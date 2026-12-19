package com.briefready.dto;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.Instant;

public record VersionDetail(
        Long id,
        Long briefId,
        int versionNumber,
        String title,
        String changeNote,
        Instant createdAt,
        boolean current,
        JsonNode content,
        ScopeChanges changes,
        Integer previousVersionNumber,
        JsonNode previousContent,
        String comparisonError) {
}