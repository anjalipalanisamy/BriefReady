package com.briefready.service;

import com.briefready.dto.ChangePasswordRequest;
import com.briefready.dto.MessageResponse;
import com.briefready.dto.UserDto;
import com.briefready.entity.User;
import com.briefready.entity.UserAvatar;
import com.briefready.exception.ApiException;
import com.briefready.repository.UserAvatarRepository;
import com.briefready.repository.UserRepository;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class UserService {
    private static final long MAX_AVATAR_BYTES = 2L * 1024 * 1024;

    private final UserRepository users;
    private final UserAvatarRepository avatars;
    private final PasswordEncoder encoder;

    public UserService(UserRepository users, UserAvatarRepository avatars, PasswordEncoder encoder) {
        this.users = users;
        this.avatars = avatars;
        this.encoder = encoder;
    }

    private User find(Long id) {
        return users.findById(id).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Your account no longer exists."));
    }

    public UserDto me(Long id) {
        return UserDto.from(find(id));
    }

    @Transactional
    public UserDto updateProfile(Long id, String fullName) {
        User u = find(id);
        u.setFullName(fullName.trim());
        return UserDto.from(users.save(u));
    }

    @Transactional
    public MessageResponse changePassword(Long id, ChangePasswordRequest r) {
        User u = find(id);
        boolean currentTooLong = r.currentPassword().getBytes(StandardCharsets.UTF_8).length > 72;
        if (currentTooLong || !encoder.matches(r.currentPassword(), u.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }
        if (r.newPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "New password is too long.");
        }
        if (r.currentPassword().equals(r.newPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "The new password must be different from the current one.");
        }
        u.setPasswordHash(encoder.encode(r.newPassword()));
        users.save(u);
        return new MessageResponse("Password changed.");
    }

    @Transactional
    public UserDto saveAvatar(Long id, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please choose an image to upload.");
        }
        if (file.getSize() > MAX_AVATAR_BYTES) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "Image must be 2 MB or smaller.");
        }
        byte[] data;
        try {
            data = file.getBytes();
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Could not read the uploaded image.");
        }
        String type = sniff(data);
        if (type == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only JPEG, PNG or WebP images are allowed.");
        }
        User u = find(id);
        UserAvatar a = avatars.findById(id).orElseGet(UserAvatar::new);
        a.setUserId(id);
        a.setContentType(type);
        a.setData(data);
        a.setUpdatedAt(Instant.now());
        avatars.save(a);
        u.setHasAvatar(true);
        return UserDto.from(users.save(u));
    }

    @Transactional(readOnly = true)
    public UserAvatar avatar(Long id) {
        return avatars.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No profile picture."));
    }

    @Transactional
    public UserDto deleteAvatar(Long id) {
        User u = find(id);
        if (avatars.existsById(id)) avatars.deleteById(id);
        u.setHasAvatar(false);
        return UserDto.from(users.save(u));
    }

    /** Detects the real image type from its first bytes; returns null for anything else. */
    static String sniff(byte[] d) {
        if (d.length < 12) return null;
        if ((d[0] & 0xFF) == 0xFF && (d[1] & 0xFF) == 0xD8 && (d[2] & 0xFF) == 0xFF) return "image/jpeg";
        if ((d[0] & 0xFF) == 0x89 && d[1] == 'P' && d[2] == 'N' && d[3] == 'G'
                && d[4] == 0x0D && d[5] == 0x0A && d[6] == 0x1A && d[7] == 0x0A) return "image/png";
        if (d[0] == 'R' && d[1] == 'I' && d[2] == 'F' && d[3] == 'F'
                && d[8] == 'W' && d[9] == 'E' && d[10] == 'B' && d[11] == 'P') return "image/webp";
        return null;
    }
}