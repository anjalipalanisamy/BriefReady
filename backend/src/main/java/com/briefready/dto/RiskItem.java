package com.briefready.dto;

public record RiskItem(
        String id,
        String category,
        String title,
        String level,
        String why,
        String mitigation) {
}