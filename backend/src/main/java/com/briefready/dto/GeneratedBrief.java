package com.briefready.dto;

import java.time.Instant;
import java.util.List;

/** The brief produced by /api/brief/generate. Same fields the frontend BriefEditor already uses. */
public record GeneratedBrief(
        Long id,
        String title,
        String overview,
        List<Section> sections,
        Instant updatedAt) {

    public record Section(String id, String heading, String content) {}
}