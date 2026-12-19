package com.briefready.controller;

import com.briefready.dto.RiskResponse;
import com.briefready.service.RiskService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/briefs/{briefId}/risks")
public class RiskController {
    private final RiskService service;

    public RiskController(RiskService service) {
        this.service = service;
    }

    @GetMapping
    public RiskResponse get(@AuthenticationPrincipal Long userId, @PathVariable Long briefId) {
        return service.get(userId, briefId);
    }

    @PostMapping
    public RiskResponse analyze(@AuthenticationPrincipal Long userId, @PathVariable Long briefId) {
        return service.analyze(userId, briefId);
    }
}