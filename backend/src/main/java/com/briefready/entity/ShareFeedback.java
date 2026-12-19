package com.briefready.entity;

import jakarta.persistence.*;
import java.time.Instant;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Table(name = "share_feedback", indexes = @Index(name = "idx_share_feedback_share", columnList = "share_id"))
public class ShareFeedback {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "share_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private BriefShare share;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private FeedbackType type;

    @Column(name = "author_name", nullable = false, length = 100)
    private String authorName;

    @Column(length = 2000)
    private String comment;

    /** Set by the project owner after reviewing a requested change. */
    @Column(nullable = false)
    private boolean resolved;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public BriefShare getShare() { return share; }
    public void setShare(BriefShare share) { this.share = share; }
    public FeedbackType getType() { return type; }
    public void setType(FeedbackType type) { this.type = type; }
    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }
    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
    public boolean isResolved() { return resolved; }
    public void setResolved(boolean resolved) { this.resolved = resolved; }
    public Instant getCreatedAt() { return createdAt; }
}