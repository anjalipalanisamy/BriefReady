package com.briefready.dto;

import jakarta.validation.constraints.*;

public record ChangePasswordRequest(
        @NotBlank(message = "Current password is required.")
        @Size(max = 128, message = "Password is too long.")
        String currentPassword,

        @NotBlank(message = "New password is required.")
        @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).{8,72}$",
                message = "Password must be 8 to 72 characters and include at least one letter and one number.")
        String newPassword) {
}