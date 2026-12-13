package com.briefready.entity;

import jakarta.persistence.*;
import java.time.Instant;

/** Login tokens (by their unique ID) that were logged out before they expired. */
@Entity
@Table(name = "revoked_token")
public class RevokedToken {
    @Id
    @Column(length = 64)
    private String jti;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    protected RevokedToken() {}

    public RevokedToken(String jti, Instant expiresAt) {
        this.jti = jti;
        this.expiresAt = expiresAt;
    }

    public String getJti() { return jti; }
    public Instant getExpiresAt() { return expiresAt; }
}