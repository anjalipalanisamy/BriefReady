package com.briefready.dto;

public record ChangeItem(
        String title,
        String description,
        String before,
        String after,
        String impact) {
}