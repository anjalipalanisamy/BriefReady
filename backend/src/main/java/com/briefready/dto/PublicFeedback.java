package com.briefready.dto;

import java.time.Instant;

public record PublicFeedback(String type, String authorName, String comment, Instant createdAt) {
}