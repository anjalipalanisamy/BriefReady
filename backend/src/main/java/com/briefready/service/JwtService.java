package com.briefready.service;

import com.briefready.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/** Creates and verifies signed login tokens (JWT). */
@Service
public class JwtService {
    public record Issued(String token, String jti, Instant expiresAt) {}

    private final SecretKey key;
    private final Duration normalLifetime;
    private final Duration rememberLifetime;

    public JwtService(@Value("${app.jwt.secret:}") String secret,
                      @Value("${app.jwt.expiration-minutes:1440}") long minutes,
                      @Value("${app.jwt.remember-days:7}") long rememberDays) {
        if (secret == null || secret.length() < 32) {
            throw new IllegalStateException(
                    "JWT_SECRET is missing or too short. Add JWT_SECRET (at least 32 characters) to backend/.env.");
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.normalLifetime = Duration.ofMinutes(minutes);
        this.rememberLifetime = Duration.ofDays(rememberDays);
    }

    public Issued issue(User user, boolean rememberMe) {
        Instant now = Instant.now();
        Instant expires = now.plus(rememberMe ? rememberLifetime : normalLifetime);
        String jti = UUID.randomUUID().toString();
        String token = Jwts.builder()
                .id(jti)
                .subject(String.valueOf(user.getId()))
                .claim("email", user.getEmail())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expires))
                .signWith(key)
                .compact();
        return new Issued(token, jti, expires);
    }

    /** Throws io.jsonwebtoken.JwtException if the token is invalid, tampered with, or expired. */
    public Claims parse(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
}