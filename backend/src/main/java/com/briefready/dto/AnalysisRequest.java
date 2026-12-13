package com.briefready.dto;

import com.briefready.validation.MeaningfulText;
import jakarta.validation.constraints.Size;

public record AnalysisRequest(
        @MeaningfulText
        @Size(max = 5000, message = "The project description is too long. Please keep it under 5000 characters.")
        String request) {
}
