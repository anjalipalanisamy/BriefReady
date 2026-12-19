package com.briefready.dto;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateVersionRequest(
        @NotBlank(message = "Title is required.")
        @Size(max = 200, message = "Title must be 200 characters or fewer.")
        String title,

        @NotNull(message = "Brief content is required.")
        JsonNode content,

        @Size(max = 300, message = "The note must be 300 characters or fewer.")
        String note) {
}