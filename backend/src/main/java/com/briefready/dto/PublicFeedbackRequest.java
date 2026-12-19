package com.briefready.dto;

import com.briefready.entity.FeedbackType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PublicFeedbackRequest(
        @NotNull(message = "Choose approve, request revisions, or comment.")
        FeedbackType type,

        @NotBlank(message = "Please enter your name.")
        @Size(max = 100, message = "Your name must be 100 characters or fewer.")
        String authorName,

        @Size(max = 2000, message = "Your comment must be 2000 characters or fewer.")
        String comment) {
}