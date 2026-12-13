package com.briefready.dto;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.Instant;

public record BriefDto(Long id, String title, JsonNode content, Instant createdAt, Instant updatedAt) {
}