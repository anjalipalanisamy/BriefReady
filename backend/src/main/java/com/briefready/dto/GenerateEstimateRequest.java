package com.briefready.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record GenerateEstimateRequest(
        @Pattern(regexp = "^[A-Za-z]{3,8}$", message = "Currency must be 3 to 8 letters, for example USD or INR.")
        String currency,

        @DecimalMin(value = "0", message = "Hourly rate cannot be negative.")
        @DecimalMax(value = "100000", message = "Hourly rate is too large.")
        BigDecimal hourlyRate,

        @DecimalMin(value = "1", message = "Hours per day must be at least 1.")
        @DecimalMax(value = "16", message = "Hours per day must be 16 or fewer.")
        Double hoursPerDay,

        @Min(value = 1, message = "Team size must be at least 1.")
        @Max(value = 50, message = "Team size must be 50 or fewer.")
        Integer teamSize,

        LocalDate startDate) {
}