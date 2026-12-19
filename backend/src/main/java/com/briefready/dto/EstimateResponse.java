package com.briefready.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record EstimateResponse(
        Long id,
        Long briefId,
        String currency,
        BigDecimal hourlyRate,
        double hoursPerDay,
        int teamSize,
        LocalDate startDate,
        List<EstimateTask> tasks,
        List<EstimateMilestone> milestones,
        List<String> assumptions,
        double totalHours,
        BigDecimal totalCost,
        int totalWorkingDays,
        LocalDate endDate,
        boolean aiGenerated,
        boolean userEdited,
        Instant updatedAt,
        String disclaimer) {
}