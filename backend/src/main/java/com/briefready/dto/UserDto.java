package com.briefready.dto;

import com.briefready.entity.User;
import java.time.Instant;

public record UserDto(Long id, String fullName, String email, boolean emailVerified, boolean hasAvatar, Instant createdAt) {
    public static UserDto from(User u) {
        return new UserDto(u.getId(), u.getFullName(), u.getEmail(), u.isEmailVerified(), u.isHasAvatar(), u.getCreatedAt());
    }
}