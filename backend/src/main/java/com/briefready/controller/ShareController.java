package com.briefready.controller;

import com.briefready.dto.CreateShareRequest;
import com.briefready.dto.FeedbackDto;
import com.briefready.dto.MessageResponse;
import com.briefready.dto.ShareCreated;
import com.briefready.dto.ShareSummary;
import com.briefready.service.ShareService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/briefs/{briefId}/shares")
public class ShareController {
    private final ShareService service;

    public ShareController(ShareService service) {
        this.service = service;
    }

    @GetMapping
    public List<ShareSummary> list(@AuthenticationPrincipal Long userId, @PathVariable Long briefId) {
        return service.list(userId, briefId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ShareCreated create(@AuthenticationPrincipal Long userId, @PathVariable Long briefId,
                               @Valid @RequestBody(required = false) CreateShareRequest body) {
        return service.create(userId, briefId, body == null ? null : body.expiresInDays());
    }

    @DeleteMapping("/{shareId}")
    public MessageResponse revoke(@AuthenticationPrincipal Long userId, @PathVariable Long briefId, @PathVariable Long shareId) {
        service.revoke(userId, briefId, shareId);
        return new MessageResponse("Share link turned off.");
    }

    @PutMapping("/{shareId}/feedback/{feedbackId}/resolve")
    public FeedbackDto resolve(@AuthenticationPrincipal Long userId, @PathVariable Long briefId, @PathVariable Long shareId,
                               @PathVariable Long feedbackId, @RequestParam(defaultValue = "true") boolean resolved) {
        return service.resolve(userId, briefId, shareId, feedbackId, resolved);
    }
}