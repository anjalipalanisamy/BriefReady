package com.briefready.dto;

import java.util.List;

public record ScopeChanges(
        String summary,
        String scopeImpact,
        List<ChangeItem> added,
        List<ChangeItem> modified,
        List<ChangeItem> removed,
        List<ChangeItem> requirementChanges) {
}