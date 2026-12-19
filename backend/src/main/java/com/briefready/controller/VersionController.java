package com.briefready.controller;

import com.briefready.dto.CreateVersionRequest;
import com.briefready.dto.VersionDetail;
import com.briefready.dto.VersionSummary;
import com.briefready.service.VersionService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/briefs/{briefId}/versions")
public class VersionController {
    private final VersionService service;

    public VersionController(VersionService service) {
        this.service = service;
    }

    @GetMapping
    public List<VersionSummary> list(@AuthenticationPrincipal Long userId, @PathVariable Long briefId) {
        return service.list(userId, briefId);
    }

    @GetMapping("/{versionId}")
    public VersionDetail get(@AuthenticationPrincipal Long userId, @PathVariable Long briefId, @PathVariable Long versionId) {
        return service.get(userId, briefId, versionId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VersionDetail create(@AuthenticationPrincipal Long userId, @PathVariable Long briefId,
                                @Valid @RequestBody CreateVersionRequest body) {
        return service.create(userId, briefId, body);
    }

    @PostMapping("/{versionId}/compare")
    public VersionDetail compareAgain(@AuthenticationPrincipal Long userId, @PathVariable Long briefId,
                                      @PathVariable Long versionId) {
        return service.compareAgain(userId, briefId, versionId);
    }
}