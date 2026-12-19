package com.briefready.dto;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.Instant;
import java.util.List;

public record PublicShare(
        String title,
        JsonNode content,
        String status,
        Instant expiresAt,
        String sharedBy,
        List<PublicFeedback> feedback) {
}