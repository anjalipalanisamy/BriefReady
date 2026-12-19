package com.briefready.service;

import com.briefready.dto.*;
import com.briefready.entity.*;
import com.briefready.exception.ApiException;
import com.briefready.repository.BriefShareRepository;
import com.briefready.repository.ShareFeedbackRepository;
import com.briefready.repository.UserRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ShareService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int DEFAULT_DAYS = 30;

    private final BriefAccessService access;
    private final BriefShareRepository shares;
    private final ShareFeedbackRepository feedbackRepo;
    private final UserRepository users;
    private final ObjectMapper mapper;

    public ShareService(BriefAccessService access, BriefShareRepository shares, ShareFeedbackRepository feedbackRepo,
                        UserRepository users, ObjectMapper mapper) {
        this.access = access;
        this.shares = shares;
        this.feedbackRepo = feedbackRepo;
        this.users = users;
        this.mapper = mapper;
    }

    // ---------- owner side ----------

    @Transactional
    public ShareCreated create(Long userId, Long briefId, Integer expiresInDays) {
        SavedBrief brief = access.owned(userId, briefId);
        for (BriefShare old : shares.findByBrief_IdAndActiveTrue(briefId)) {
            old.setActive(false);
        }
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        BriefShare s = new BriefShare();
        s.setBrief(brief);
        s.setTokenHash(sha256(token));
        s.setStatus(ShareStatus.PENDING);
        s.setActive(true);
        s.setTitleSnapshot(brief.getTitle());
        s.setContentSnapshot(brief.getContent());
        s.setExpiresAt(Instant.now().plus(Duration.ofDays(expiresInDays == null ? DEFAULT_DAYS : expiresInDays)));
        BriefShare saved = shares.save(s);
        return new ShareCreated(saved.getId(), token, saved.getExpiresAt());
    }

    @Transactional(readOnly = true)
    public List<ShareSummary> list(Long userId, Long briefId) {
        access.owned(userId, briefId);
        Instant now = Instant.now();
        return shares.findByBrief_IdOrderByCreatedAtDesc(briefId).stream().map(s -> {
            List<FeedbackDto> fb = feedbackRepo.findByShare_IdOrderByCreatedAtDesc(s.getId()).stream().map(this::toDto).toList();
            int open = (int) fb.stream().filter(f -> "REVISION_REQUESTED".equals(f.type()) && !f.resolved()).count();
            return new ShareSummary(s.getId(), s.getStatus().name(), s.isActive(), s.getExpiresAt().isBefore(now),
                    s.getTitleSnapshot(), s.getCreatedAt(), s.getExpiresAt(), s.getStatusUpdatedAt(), open, fb);
        }).toList();
    }

    @Transactional
    public void revoke(Long userId, Long briefId, Long shareId) {
        access.owned(userId, briefId);
        BriefShare s = shares.findByIdAndBrief_Id(shareId, briefId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Share link not found."));
        s.setActive(false);
    }

    @Transactional
    public FeedbackDto resolve(Long userId, Long briefId, Long shareId, Long feedbackId, boolean resolved) {
        access.owned(userId, briefId);
        shares.findByIdAndBrief_Id(shareId, briefId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Share link not found."));
        ShareFeedback f = feedbackRepo.findByIdAndShare_Id(feedbackId, shareId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Feedback not found."));
        f.setResolved(resolved);
        return toDto(f);
    }

    // ---------- client side (no login) ----------

    @Transactional(readOnly = true)
    public PublicShare view(String token) {
        return toPublic(validShare(token));
    }

    @Transactional
    public PublicShare submit(String token, PublicFeedbackRequest req) {
        BriefShare s = validShare(token);
        String comment = req.comment() == null ? "" : req.comment().trim();
        if (req.type() != FeedbackType.APPROVED && comment.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please write a comment.");
        }
        ShareFeedback f = new ShareFeedback();
        f.setShare(s);
        f.setType(req.type());
        f.setAuthorName(req.authorName().trim());
        f.setComment(comment.isEmpty() ? null : comment);
        feedbackRepo.save(f);

        if (req.type() == FeedbackType.APPROVED) {
            s.setStatus(ShareStatus.APPROVED);
            s.setStatusUpdatedAt(Instant.now());
        } else if (req.type() == FeedbackType.REVISION_REQUESTED) {
            s.setStatus(ShareStatus.REVISION_REQUESTED);
            s.setStatusUpdatedAt(Instant.now());
        }
        return toPublic(s);
    }

    // ---------- helpers ----------

    private BriefShare validShare(String token) {
        ApiException invalid = new ApiException(HttpStatus.NOT_FOUND, "This link is not valid or has expired.");
        if (token == null || token.length() < 20 || token.length() > 100) throw invalid;
        BriefShare s = shares.findByTokenHash(sha256(token)).orElseThrow(() -> invalid);
        if (!s.isActive() || s.getExpiresAt().isBefore(Instant.now())) throw invalid;
        return s;
    }

    private PublicShare toPublic(BriefShare s) {
        JsonNode content;
        try {
            content = mapper.readTree(s.getContentSnapshot());
        } catch (JsonProcessingException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "This brief cannot be displayed.");
        }
        String owner = users.findById(s.getBrief().getUserId()).map(User::getFullName).orElse("the project owner");
        List<PublicFeedback> fb = feedbackRepo.findByShare_IdOrderByCreatedAtDesc(s.getId()).stream()
                .map(f -> new PublicFeedback(f.getType().name(), f.getAuthorName(), f.getComment(), f.getCreatedAt())).toList();
        return new PublicShare(s.getTitleSnapshot(), content, s.getStatus().name(), s.getExpiresAt(), owner, fb);
    }

    private FeedbackDto toDto(ShareFeedback f) {
        return new FeedbackDto(f.getId(), f.getType().name(), f.getAuthorName(), f.getComment(), f.isResolved(), f.getCreatedAt());
    }

    private static String sha256(String s) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}