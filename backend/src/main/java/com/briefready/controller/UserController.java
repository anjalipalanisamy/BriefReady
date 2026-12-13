package com.briefready.controller;

import com.briefready.dto.*;
import com.briefready.entity.UserAvatar;
import com.briefready.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/me")
public class UserController {
    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    @GetMapping
    public UserDto me(@AuthenticationPrincipal Long userId) {
        return service.me(userId);
    }

    @PutMapping
    public UserDto update(@AuthenticationPrincipal Long userId, @Valid @RequestBody UpdateProfileRequest body) {
        return service.updateProfile(userId, body.fullName());
    }

    @PostMapping("/password")
    public MessageResponse password(@AuthenticationPrincipal Long userId, @Valid @RequestBody ChangePasswordRequest body) {
        return service.changePassword(userId, body);
    }

    @PostMapping(value = "/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public UserDto uploadAvatar(@AuthenticationPrincipal Long userId, @RequestParam("file") MultipartFile file) {
        return service.saveAvatar(userId, file);
    }

    @GetMapping("/avatar")
    public ResponseEntity<byte[]> avatar(@AuthenticationPrincipal Long userId) {
        UserAvatar a = service.avatar(userId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(a.getContentType()))
                .cacheControl(CacheControl.noCache().cachePrivate())
                .header("X-Content-Type-Options", "nosniff")
                .body(a.getData());
    }

    @DeleteMapping("/avatar")
    public UserDto deleteAvatar(@AuthenticationPrincipal Long userId) {
        return service.deleteAvatar(userId);
    }
}