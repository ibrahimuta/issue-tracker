package com.issuetracker.dto;

import jakarta.validation.constraints.NotBlank;

public record ProjectRequest(@NotBlank String name) {}
