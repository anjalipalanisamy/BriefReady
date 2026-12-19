package com.briefready.dto;

import java.time.Instant;

/** The token is shown only once, when the link is created. */
public record ShareCreated(Long id, String token, Instant expiresAt) {
}