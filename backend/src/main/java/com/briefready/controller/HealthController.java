package com.briefready.controller;

import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {
    @Value("${gemini.api-key:}") private String apiKey;
    @Value("${gemini.model}") private String model;

    @GetMapping
    public Map<String, Object> health() {
        return Map.of("status", "UP", "geminiConfigured", !apiKey.isBlank(), "model", model);
    }
}
