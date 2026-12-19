package com.briefready.controller;

import com.briefready.dto.PublicFeedbackRequest;
import com.briefready.dto.PublicShare;
import com.briefready.service.RateLimiter;
import com.briefready.service.ShareService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/shares/{token}")
public class PublicShareController {
    private final ShareService service;
    private final RateLimiter limiter;

    public PublicShareController(ShareService service, RateLimiter limiter) {
        this.service = service;
        this.limiter = limiter;
    }

    @GetMapping
    public ResponseEntity<PublicShare> view(@PathVariable String token, HttpServletRequest request) {
        limiter.check("share-view:" + clientIp(request), 60, 60_000);
        return reply(service.view(token));
    }

    @PostMapping("/feedback")
    public ResponseEntity<PublicShare> submit(@PathVariable String token, @Valid @RequestBody PublicFeedbackRequest body,
                                              HttpServletRequest request) {
        limiter.check("share-feedback:" + clientIp(request), 10, 3_600_000);
        return reply(service.submit(token, body));
    }

    private static ResponseEntity<PublicShare> reply(PublicShare body) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header("X-Robots-Tag", "noindex, nofollow")
                .body(body);
    }

    private static String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) return forwarded.split(",")[0].trim();
        return request.getRemoteAddr();
    }
}