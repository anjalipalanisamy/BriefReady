package com.briefready.dto;

import java.time.Instant;

public record VersionSummary(
        Long id,
        int versionNumber,
        String title,
        String changeNote,
        Instant createdAt,
        boolean current,
        String scopeImpact,
        int added,
        int modified,
        int removed) {
}