package com.briefready.dto;

import java.time.Instant;
import java.util.List;

public record RiskResponse(
        Long briefId,
        String overallLevel,
        String verdict,
        int feasibilityScore,
        String summary,
        List<RiskItem> risks,
        boolean outdated,
        Instant updatedAt,
        String disclaimer) {
}