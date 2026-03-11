package com.issuetracker.dto;

import jakarta.validation.constraints.NotBlank;

public record CommentRequest(@NotBlank String body) {}
