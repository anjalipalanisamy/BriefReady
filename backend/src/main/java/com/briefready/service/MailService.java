package com.briefready.service;

import com.briefready.entity.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Sends plain-text emails. Email is OPTIONAL: it is enabled only when MAIL_USERNAME and
 * MAIL_PASSWORD are both set. When disabled, nothing is sent and the app keeps working.
 */
@Service
public class MailService {
    private static final Logger log = LoggerFactory.getLogger(MailService.class);

    private final ObjectProvider<JavaMailSender> senderProvider;
    private final String username;
    private final String password;
    private final String from;

    public MailService(ObjectProvider<JavaMailSender> senderProvider,
                       @Value("${spring.mail.username:}") String username,
                       @Value("${spring.mail.password:}") String password,
                       @Value("${app.mail.from:}") String from) {
        this.senderProvider = senderProvider;
        this.username = username;
        this.password = password;
        this.from = from == null || from.isBlank() ? username : from;
        if (!isEnabled()) {
            log.info("Email is not configured (MAIL_USERNAME / MAIL_PASSWORD empty). "
                    + "Email verification is skipped and password-reset links are printed in this console.");
        }
    }

    public boolean isEnabled() {
        return username != null && !username.isBlank() && password != null && !password.isBlank();
    }

    /** @return true if the email was handed to the mail server. */
    public boolean sendVerification(User user, String link) {
        return send(user.getEmail(), "Verify your BriefReady email",
                "Hi " + safe(user.getFullName()) + ",\n\n"
                        + "Please confirm your email address to activate your BriefReady account:\n" + link + "\n\n"
                        + "This link expires in 24 hours. If you did not create an account, you can ignore this email.");
    }

    /** @return true if the email was sent (or, when email is disabled, the link was logged for local testing). */
    public boolean sendPasswordReset(User user, String link) {
        if (!isEnabled()) {
            log.warn("[DEV ONLY - email disabled] Password reset link for {}: {}", user.getEmail(), link);
            return true;
        }
        return send(user.getEmail(), "Reset your BriefReady password",
                "Hi " + safe(user.getFullName()) + ",\n\n"
                        + "Use this link to choose a new password:\n" + link + "\n\n"
                        + "This link expires in 1 hour and can be used once. "
                        + "If you did not request this, you can ignore this email.");
    }

    private boolean send(String to, String subject, String body) {
        if (!isEnabled()) return false;
        JavaMailSender sender = senderProvider.getIfAvailable();
        if (sender == null) return false;
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(from);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            sender.send(msg);
            return true;
        } catch (MailException e) {
            log.error("Could not send email to {}: {}", to, e.getMessage());
            return false;
        }
    }

    private static String safe(String s) {
        return s == null ? "" : s.replaceAll("[\\r\\n]", " ");
    }
}