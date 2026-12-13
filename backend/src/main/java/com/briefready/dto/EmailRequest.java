package com.briefready.dto;

import jakarta.validation.constraints.*;

public record EmailRequest(
        @NotBlank(message = "Email is required.")
        @Email(message = "Enter a valid email address.")
        String email) {
}