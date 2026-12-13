package com.briefready.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record AnalysisResponse(
        String projectTitle,
        String projectOverview,
        String projectType,
        List<String> objectives,
        List<String> targetUsers,
        List<String> nonFunctionalRequirements,
        List<String> constraints,
        List<String> responsibilities,
        List<String> timeline,
        List<Confirmed> confirmedRequirements,
        List<Unclear> unclearRequirements,
        List<Missing> missingRequirements,
        List<Contradiction> contradictions,
        List<Question> clarificationQuestions,
        List<Deliverable> deliverables,
        List<String> pendingDecisions,
        boolean needsMoreDetail,
        String note) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Confirmed(String title, String description, String evidence, String status) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Unclear(String title, String originalPhrase, String reason, String question, String status) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Missing(String title, String reason, String question, String status) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Contradiction(String title, String description, String question) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Question(String question, String priority) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Deliverable(String title, String source) {}
}
