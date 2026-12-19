package com.briefready.controller;

import com.briefready.dto.EstimateRequest;
import com.briefready.dto.EstimateResponse;
import com.briefready.dto.GenerateEstimateRequest;
import com.briefready.service.EstimateService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/briefs/{briefId}/estimate")
public class EstimateController {
    private final EstimateService service;

    public EstimateController(EstimateService service) {
        this.service = service;
    }

    @GetMapping
    public EstimateResponse get(@AuthenticationPrincipal Long userId, @PathVariable Long briefId) {
        return service.get(userId, briefId);
    }

    @PostMapping("/generate")
    public EstimateResponse generate(@AuthenticationPrincipal Long userId, @PathVariable Long briefId,
                                     @Valid @RequestBody(required = false) GenerateEstimateRequest body) {
        return service.generate(userId, briefId, body);
    }

    @PutMapping
    public EstimateResponse update(@AuthenticationPrincipal Long userId, @PathVariable Long briefId,
                                   @Valid @RequestBody EstimateRequest body) {
        return service.update(userId, briefId, body);
    }
}