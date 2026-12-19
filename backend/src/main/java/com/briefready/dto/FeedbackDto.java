package com.briefready.dto;

import java.time.Instant;

public record FeedbackDto(
        Long id,
        String type,
        String authorName,
        String comment,
        boolean resolved,
        Instant createdAt) {
}