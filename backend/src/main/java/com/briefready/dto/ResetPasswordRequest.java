package com.briefready.dto;

import jakarta.validation.constraints.*;

public record ResetPasswordRequest(
        @NotBlank(message = "Token is required.")
        @Size(max = 200, message = "Token is invalid.")
        String token,

        @NotBlank(message = "Password is required.")
        @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).{8,72}$",
                message = "Password must be 8 to 72 characters and include at least one letter and one number.")
        String newPassword) {
}