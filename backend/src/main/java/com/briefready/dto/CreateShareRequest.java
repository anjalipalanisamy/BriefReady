package com.briefready.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record CreateShareRequest(
        @Min(value = 1, message = "The link must last at least 1 day.")
        @Max(value = 90, message = "The link can last at most 90 days.")
        Integer expiresInDays) {
}