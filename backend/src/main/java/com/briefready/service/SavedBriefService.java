package com.briefready.service;

import com.briefready.dto.BriefDto;
import com.briefready.dto.BriefSummary;
import com.briefready.dto.SaveBriefRequest;
import com.briefready.entity.SavedBrief;
import com.briefready.exception.ApiException;
import com.briefready.repository.SavedBriefRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SavedBriefService {
    private static final int MAX_CONTENT_CHARS = 1_000_000;

    private final SavedBriefRepository repo;
    private final ObjectMapper mapper;

    public SavedBriefService(SavedBriefRepository repo, ObjectMapper mapper) {
        this.repo = repo;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<BriefSummary> list(Long userId) {
        return repo.findSummaries(userId);
    }

    @Transactional(readOnly = true)
    public BriefDto get(Long userId, Long id) {
        return toDto(owned(userId, id));
    }

    @Transactional
    public BriefDto create(Long userId, SaveBriefRequest r) {
        SavedBrief b = new SavedBrief();
        b.setUserId(userId);
        apply(b, r);
        return toDto(repo.save(b));
    }

    @Transactional
    public BriefDto update(Long userId, Long id, SaveBriefRequest r) {
        SavedBrief b = owned(userId, id);
        apply(b, r);
        return toDto(repo.save(b));
    }

    @Transactional
    public void delete(Long userId, Long id) {
        repo.delete(owned(userId, id));
    }

    private SavedBrief owned(Long userId, Long id) {
        return repo.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Brief not found."));
    }

    private void apply(SavedBrief b, SaveBriefRequest r) {
        if (!r.content().isObject()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Brief content must be a JSON object.");
        }
        String json = r.content().toString();
        if (json.length() > MAX_CONTENT_CHARS) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "This brief is too large to save.");
        }
        b.setTitle(r.title().trim());
        b.setContent(json);
    }

    private BriefDto toDto(SavedBrief b) {
        try {
            JsonNode content = mapper.readTree(b.getContent());
            return new BriefDto(b.getId(), b.getTitle(), content, b.getCreatedAt(), b.getUpdatedAt());
        } catch (JsonProcessingException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "This saved brief is damaged and cannot be opened.");
        }
    }
}