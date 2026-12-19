package com.briefready.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record EstimateRequest(
        @NotBlank(message = "Currency is required.")
        @Pattern(regexp = "^[A-Za-z]{3,8}$", message = "Currency must be 3 to 8 letters, for example USD or INR.")
        String currency,

        @NotNull(message = "Hourly rate is required.")
        @DecimalMin(value = "0", message = "Hourly rate cannot be negative.")
        @DecimalMax(value = "100000", message = "Hourly rate is too large.")
        BigDecimal hourlyRate,

        @NotNull(message = "Hours per day is required.")
        @DecimalMin(value = "1", message = "Hours per day must be at least 1.")
        @DecimalMax(value = "16", message = "Hours per day must be 16 or fewer.")
        Double hoursPerDay,

        @NotNull(message = "Team size is required.")
        @Min(value = 1, message = "Team size must be at least 1.")
        @Max(value = 50, message = "Team size must be 50 or fewer.")
        Integer teamSize,

        @NotNull(message = "Start date is required.")
        LocalDate startDate,

        @NotEmpty(message = "Add at least one task.")
        @Size(max = 60, message = "An estimate can have at most 60 tasks.")
        List<@Valid EstimateTask> tasks,

        @Size(max = 30, message = "An estimate can have at most 30 milestones.")
        List<@Valid EstimateMilestone> milestones,

        @Size(max = 15, message = "Too many assumptions.")
        List<@Size(max = 300, message = "Each assumption must be 300 characters or fewer.") String> assumptions) {
}