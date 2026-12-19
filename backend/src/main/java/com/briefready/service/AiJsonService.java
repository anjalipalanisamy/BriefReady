package com.briefready.service;

import com.briefready.exception.AiServiceException;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

/** Sends a prompt to Gemini and returns the JSON answer. Used by the estimator, risk analyzer and scope comparison. */
@Service
public class AiJsonService {
    private static final Logger log = LoggerFactory.getLogger(AiJsonService.class);
    private static final String BASE = "https://generativelanguage.googleapis.com/v1beta/models/";
    private static final long[] RETRY_DELAYS_MS = {2000, 4000};

    private final ObjectMapper mapper;
    private final String apiKey;
    private final String model;
    private final RestClient client;

    public AiJsonService(ObjectMapper mapper,
                         @Value("${gemini.api-key:}") String apiKey,
                         @Value("${gemini.model}") String model,
                         @Value("${gemini.long-timeout-seconds:60}") int timeoutSeconds) {
        this.mapper = mapper;
        this.apiKey = apiKey;
        this.model = model;
        SimpleClientHttpRequestFactory f = new SimpleClientHttpRequestFactory();
        f.setConnectTimeout(10_000);
        f.setReadTimeout(timeoutSeconds * 1000);
        this.client = RestClient.builder().requestFactory(f).build();
    }

    public JsonNode generateJson(String systemPrompt, String userText) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new AiServiceException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The AI service is not configured. Add GEMINI_API_KEY to the backend settings.");
        }
        Map<String, Object> body = Map.of(
                "systemInstruction", Map.of("parts", List.of(Map.of("text", systemPrompt))),
                "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", userText)))),
                "generationConfig", Map.of(
                        "temperature", 0.3,
                        "responseMimeType", "application/json",
                        "maxOutputTokens", 8192));

        String text = extractText(callWithRetry(body));
        try {
            return mapper.readTree(text);
        } catch (JsonProcessingException e) {
            log.warn("Gemini returned unparseable JSON");
            throw new AiServiceException(HttpStatus.BAD_GATEWAY, "The AI returned an invalid response. Please try again.");
        }
    }

    private String callWithRetry(Map<String, Object> body) {
        for (int attempt = 0; ; attempt++) {
            try {
                return call(body);
            } catch (AiServiceException e) {
                boolean temporary = e.getStatus() == HttpStatus.BAD_GATEWAY || e.getStatus() == HttpStatus.GATEWAY_TIMEOUT;
                if (!temporary || attempt >= RETRY_DELAYS_MS.length) throw e;
                log.warn("Gemini attempt {} failed ({}), retrying", attempt + 1, e.getStatus().value());
                try {
                    Thread.sleep(RETRY_DELAYS_MS[attempt]);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    throw e;
                }
            }
        }
    }

    private String call(Map<String, Object> body) {
        try {
            String raw = client.post().uri(BASE + model + ":generateContent")
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);
            if (raw == null || raw.isBlank()) {
                throw new AiServiceException(HttpStatus.BAD_GATEWAY, "The AI returned an empty response. Please try again.");
            }
            return raw;
        } catch (RestClientResponseException e) {
            int code = e.getStatusCode().value();
            log.warn("Gemini HTTP {}", code);
            if (code == 429) throw new AiServiceException(HttpStatus.TOO_MANY_REQUESTS,
                    "The AI service rate limit was reached. Please wait a minute and try again.");
            if (code == 400 || code == 401 || code == 403) throw new AiServiceException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The AI service rejected the request. Check the Gemini API key and model name.");
            if (code == 404) throw new AiServiceException(HttpStatus.SERVICE_UNAVAILABLE,
                    "The configured Gemini model was not found. Check GEMINI_MODEL.");
            throw new AiServiceException(HttpStatus.BAD_GATEWAY, "The AI service is temporarily unavailable. Please try again.");
        } catch (ResourceAccessException e) {
            log.warn("Gemini connection problem: {}", e.getClass().getSimpleName());
            throw new AiServiceException(HttpStatus.GATEWAY_TIMEOUT, "The AI service did not respond in time. Please try again.");
        }
    }

    private String extractText(String raw) {
        try {
            JsonNode root = mapper.readTree(raw);
            if (!root.path("promptFeedback").path("blockReason").asText("").isEmpty()) {
                throw new AiServiceException(HttpStatus.UNPROCESSABLE_ENTITY,
                        "The AI could not process this brief. Please edit the text and try again.");
            }
            StringBuilder sb = new StringBuilder();
            for (JsonNode part : root.path("candidates").path(0).path("content").path("parts")) {
                sb.append(part.path("text").asText(""));
            }
            String t = sb.toString().trim();
            if (t.startsWith("```")) {
                t = t.replaceFirst("^```(?:json)?", "").replaceFirst("```\\s*$", "").trim();
            }
            if (t.isEmpty()) {
                throw new AiServiceException(HttpStatus.BAD_GATEWAY, "The AI returned an empty response. Please try again.");
            }
            return t;
        } catch (JsonProcessingException e) {
            throw new AiServiceException(HttpStatus.BAD_GATEWAY, "The AI returned an invalid response. Please try again.");
        }
    }
}