package com.briefready.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * One development task. Inputs: id, name, description, hours, costOverride, manualStart.
 * The server fills in startDate, endDate, durationDays and cost.
 */
public record EstimateTask(
        @Size(max = 40, message = "Task id is too long.")
        String id,

        @NotBlank(message = "Every task needs a name.")
        @Size(max = 150, message = "Task names must be 150 characters or fewer.")
        String name,

        @Size(max = 500, message = "Task descriptions must be 500 characters or fewer.")
        String description,

        @NotNull(message = "Every task needs its hours.")
        @DecimalMin(value = "0.5", message = "Task hours must be at least 0.5.")
        @DecimalMax(value = "2000", message = "Task hours must be 2000 or fewer.")
        Double hours,

        @DecimalMin(value = "0", message = "A manual task cost cannot be negative.")
        @DecimalMax(value = "100000000", message = "A manual task cost is too large.")
        BigDecimal costOverride,

        LocalDate manualStart,
        LocalDate startDate,
        LocalDate endDate,
        Integer durationDays,
        BigDecimal cost) {
}