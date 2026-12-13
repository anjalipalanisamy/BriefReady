package com.briefready.dto;

/** session is null when email verification is required before the first login. */
public record RegisterResponse(String message, boolean verificationRequired, AuthResponse session) {
}