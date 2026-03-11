package com.issuetracker.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.Set;

public record IssueRequest(
    @NotBlank String title,
    String description,
    String status,
    String priority,
    @NotNull Long projectId,
    Long assigneeId,
    Set<String> tags
) {}
