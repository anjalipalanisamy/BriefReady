package com.briefready.service;

import com.briefready.entity.SavedBrief;
import com.briefready.exception.ApiException;
import com.briefready.repository.SavedBriefRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/** One place that loads a brief only if it belongs to the logged-in user, and turns it into prompt text. */
@Service
public class BriefAccessService {
    private static final int MAX_PROMPT_CHARS = 20_000;

    private final SavedBriefRepository briefs;
    private final ObjectMapper mapper;

    public BriefAccessService(SavedBriefRepository briefs, ObjectMapper mapper) {
        this.briefs = briefs;
        this.mapper = mapper;
    }

    public SavedBrief owned(Long userId, Long briefId) {
        return briefs.findByIdAndUserId(briefId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Brief not found."));
    }

    public JsonNode content(SavedBrief brief) {
        try {
            return mapper.readTree(brief.getContent());
        } catch (JsonProcessingException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "This saved brief is damaged and cannot be opened.");
        }
    }

    /** Plain text version of a brief: title, overview and every section. */
    public String promptText(String title, JsonNode content) {
        StringBuilder sb = new StringBuilder();
        sb.append("Title: ").append(title == null ? "" : title).append('\n');
        sb.append("Overview: ").append(content.path("overview").asText("")).append("\n\n");
        for (JsonNode s : content.path("sections")) {
            sb.append("## ").append(s.path("heading").asText("")).append('\n');
            sb.append(s.path("content").asText("")).append("\n\n");
        }
        String text = sb.toString().trim();
        if (text.length() < 40) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This brief has too little content to analyse.");
        }
        return text.length() > MAX_PROMPT_CHARS ? text.substring(0, MAX_PROMPT_CHARS) : text;
    }
}