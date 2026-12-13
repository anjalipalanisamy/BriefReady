package com.briefready.controller;

import com.briefready.dto.*;
import com.briefready.service.AuthService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;

    public AuthController(AuthService auth) {
        this.auth = auth;
    }

    @GetMapping("/config")
    public Map<String, Object> config() {
        return Map.of("emailEnabled", auth.emailEnabled());
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public RegisterResponse register(@Valid @RequestBody RegisterRequest body) {
        return auth.register(body);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest body) {
        return auth.login(body);
    }

    @PostMapping("/logout")
    public MessageResponse logout(@RequestHeader(value = "Authorization", required = false) String header) {
        auth.logout(header);
        return new MessageResponse("Logged out.");
    }

    @PostMapping("/verify-email")
    public MessageResponse verify(@Valid @RequestBody TokenRequest body) {
        return auth.verifyEmail(body.token());
    }

    @PostMapping("/resend-verification")
    public MessageResponse resend(@Valid @RequestBody EmailRequest body) {
        return auth.resendVerification(body.email());
    }

    @PostMapping("/forgot-password")
    public MessageResponse forgot(@Valid @RequestBody EmailRequest body) {
        return auth.forgotPassword(body.email());
    }

    @PostMapping("/reset-password")
    public MessageResponse reset(@Valid @RequestBody ResetPasswordRequest body) {
        return auth.resetPassword(body);
    }
}