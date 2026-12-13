package com.briefready.service;

import com.briefready.dto.*;
import com.briefready.entity.*;
import com.briefready.exception.ApiException;
import com.briefready.repository.EmailTokenRepository;
import com.briefready.repository.RevokedTokenRepository;
import com.briefready.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int MAX_FAILS = 5;
    private static final Duration LOCK = Duration.ofMinutes(15);
    private static final String GENERIC_RESET = "If an account exists for that email, a password reset link has been sent.";
    private static final String GENERIC_VERIFY = "If that account exists and is not yet verified, a new verification email has been sent.";

    private record Attempt(int count, Instant lockedUntil) {}

    private final UserRepository users;
    private final EmailTokenRepository tokens;
    private final RevokedTokenRepository revoked;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final MailService mail;
    private final String frontendUrl;
    private final Duration verifyTtl;
    private final Duration resetTtl;
    private final String dummyHash;
    private final Map<String, Attempt> attempts = new ConcurrentHashMap<>();

    public AuthService(UserRepository users, EmailTokenRepository tokens, RevokedTokenRepository revoked,
                       PasswordEncoder encoder, JwtService jwt, MailService mail,
                       @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl,
                       @Value("${app.auth.verification-hours:24}") long verifyHours,
                       @Value("${app.auth.reset-minutes:60}") long resetMinutes) {
        this.users = users;
        this.tokens = tokens;
        this.revoked = revoked;
        this.encoder = encoder;
        this.jwt = jwt;
        this.mail = mail;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
        this.verifyTtl = Duration.ofHours(verifyHours);
        this.resetTtl = Duration.ofMinutes(resetMinutes);
        this.dummyHash = encoder.encode("not-a-real-password-1");
    }

    // ---------- register ----------
    @Transactional
    public RegisterResponse register(RegisterRequest r) {
        String email = norm(r.email());
        if (r.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Password is too long.");
        }
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        User u = new User();
        u.setFullName(r.fullName().trim());
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(r.password()));
        u.setEmailVerified(!mail.isEnabled()); // no email configured -> verified automatically
        try {
            users.save(u);
        } catch (DataIntegrityViolationException e) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        if (mail.isEnabled()) {
            String raw = createToken(u, EmailTokenType.VERIFY_EMAIL, verifyTtl);
            boolean sent = mail.sendVerification(u, frontendUrl + "/verify-email?token=" + raw);
            String msg = sent
                    ? "Account created. Check your email to verify your address before logging in."
                    : "Account created, but the verification email could not be sent. Use 'Resend verification email' on the login page.";
            return new RegisterResponse(msg, true, null);
        }
        return new RegisterResponse("Account created.", false, session(u, false));
    }

    // ---------- login ----------
    public AuthResponse login(LoginRequest r) {
        String email = norm(r.email());
        checkLock(email);
        User u = users.findByEmailIgnoreCase(email).orElse(null);
        boolean tooLong = r.password().getBytes(StandardCharsets.UTF_8).length > 72;
        boolean ok = !tooLong && encoder.matches(r.password(), u != null ? u.getPasswordHash() : dummyHash);
        if (u == null || !ok) {
            recordFailure(email);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        if (mail.isEnabled() && !u.isEmailVerified()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Please verify your email before logging in.");
        }
        attempts.remove(email);
        return session(u, r.rememberMe());
    }

    // ---------- logout ----------
    public void logout(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) return;
        try {
            Claims c = jwt.parse(authorizationHeader.substring(7));
            revoked.save(new RevokedToken(c.getId(), c.getExpiration().toInstant()));
            revoked.deleteExpired(Instant.now());
        } catch (JwtException | IllegalArgumentException ignored) {
            // already invalid or expired: nothing to revoke
        }
    }

    // ---------- email verification ----------
    @Transactional
    public MessageResponse verifyEmail(String rawToken) {
        EmailToken t = tokens.findByTokenHashAndType(sha256(rawToken), EmailTokenType.VERIFY_EMAIL)
                .filter(EmailToken::isUsable)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "This verification link is invalid or has expired."));
        User u = t.getUser();
        u.setEmailVerified(true);
        users.save(u);
        t.setUsedAt(Instant.now());
        tokens.save(t);
        return new MessageResponse("Email verified. You can now log in.");
    }

    @Transactional
    public MessageResponse resendVerification(String emailRaw) {
        if (mail.isEnabled()) {
            users.findByEmailIgnoreCase(norm(emailRaw)).filter(u -> !u.isEmailVerified()).ifPresent(u -> {
                String raw = createToken(u, EmailTokenType.VERIFY_EMAIL, verifyTtl);
                mail.sendVerification(u, frontendUrl + "/verify-email?token=" + raw);
            });
        }
        return new MessageResponse(GENERIC_VERIFY);
    }

    // ---------- forgot / reset password ----------
    @Transactional
    public MessageResponse forgotPassword(String emailRaw) {
        users.findByEmailIgnoreCase(norm(emailRaw)).ifPresent(u -> {
            String raw = createToken(u, EmailTokenType.RESET_PASSWORD, resetTtl);
            mail.sendPasswordReset(u, frontendUrl + "/reset-password?token=" + raw);
        });
        return new MessageResponse(GENERIC_RESET);
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest r) {
        if (r.newPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Password is too long.");
        }
        EmailToken t = tokens.findByTokenHashAndType(sha256(r.token()), EmailTokenType.RESET_PASSWORD)
                .filter(EmailToken::isUsable)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "This reset link is invalid or has expired."));
        User u = t.getUser();
        u.setPasswordHash(encoder.encode(r.newPassword()));
        u.setEmailVerified(true); // they proved control of the mailbox (or email is disabled)
        users.save(u);
        t.setUsedAt(Instant.now());
        tokens.save(t);
        attempts.remove(u.getEmail());
        return new MessageResponse("Password updated. You can now log in.");
    }

    // ---------- helpers ----------
    private AuthResponse session(User u, boolean remember) {
        JwtService.Issued issued = jwt.issue(u, remember);
        return new AuthResponse(issued.token(), issued.expiresAt(), UserDto.from(u));
    }

    private String createToken(User u, EmailTokenType type, Duration ttl) {
        tokens.deleteByUserAndType(u, type);
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        EmailToken t = new EmailToken();
        t.setUser(u);
        t.setTokenHash(sha256(raw));
        t.setType(type);
        t.setExpiresAt(Instant.now().plus(ttl));
        tokens.save(t);
        return raw;
    }

    private void checkLock(String email) {
        Attempt a = attempts.get(email);
        if (a != null && a.lockedUntil() != null && Instant.now().isBefore(a.lockedUntil())) {
            long mins = Math.max(1, Duration.between(Instant.now(), a.lockedUntil()).toMinutes() + 1);
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many failed login attempts. Try again in about " + mins + " minute(s).");
        }
    }

    private void recordFailure(String email) {
        attempts.compute(email, (k, a) -> {
            Instant now = Instant.now();
            int c = (a == null || (a.lockedUntil() != null && now.isAfter(a.lockedUntil()))) ? 1 : a.count() + 1;
            return c >= MAX_FAILS ? new Attempt(0, now.plus(LOCK)) : new Attempt(c, null);
        });
    }

    private static String norm(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private static String sha256(String s) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    public boolean emailEnabled() {
        return mail.isEnabled();
    }
}