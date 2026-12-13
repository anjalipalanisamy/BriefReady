package com.briefready.dto;

import java.time.Instant;

public record BriefSummary(Long id, String title, Instant createdAt, Instant updatedAt) {
}