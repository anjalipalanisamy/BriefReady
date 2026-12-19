package com.briefready.dto;

import java.time.Instant;
import java.util.List;

public record ShareSummary(
        Long id,
        String status,
        boolean active,
        boolean expired,
        String title,
        Instant createdAt,
        Instant expiresAt,
        Instant statusUpdatedAt,
        int openRevisionRequests,
        List<FeedbackDto> feedback) {
}