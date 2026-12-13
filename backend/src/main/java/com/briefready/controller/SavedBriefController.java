package com.briefready.controller;

import com.briefready.dto.BriefDto;
import com.briefready.dto.BriefSummary;
import com.briefready.dto.MessageResponse;
import com.briefready.dto.SaveBriefRequest;
import com.briefready.service.SavedBriefService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/briefs")
public class SavedBriefController {
    private final SavedBriefService service;

    public SavedBriefController(SavedBriefService service) {
        this.service = service;
    }

    @GetMapping
    public List<BriefSummary> list(@AuthenticationPrincipal Long userId) {
        return service.list(userId);
    }

    @GetMapping("/{id}")
    public BriefDto get(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return service.get(userId, id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BriefDto create(@AuthenticationPrincipal Long userId, @Valid @RequestBody SaveBriefRequest body) {
        return service.create(userId, body);
    }

    @PutMapping("/{id}")
    public BriefDto update(@AuthenticationPrincipal Long userId, @PathVariable Long id,
                           @Valid @RequestBody SaveBriefRequest body) {
        return service.update(userId, id, body);
    }

    @DeleteMapping("/{id}")
    public MessageResponse delete(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        service.delete(userId, id);
        return new MessageResponse("Brief deleted.");
    }
}