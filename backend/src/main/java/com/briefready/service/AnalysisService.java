package com.briefready.service;

import com.briefready.dto.AnalysisResponse;
import com.briefready.validation.AnalysisValidator;
import org.springframework.stereotype.Service;

@Service
public class AnalysisService {
    private final GeminiService gemini;
    private final AnalysisValidator validator;

    public AnalysisService(GeminiService gemini, AnalysisValidator validator) {
        this.gemini = gemini;
        this.validator = validator;
    }

    public AnalysisResponse analyze(String request) {
        AnalysisResponse raw = gemini.analyze(request);
        return validator.validateAndClean(raw, request);
    }
}
