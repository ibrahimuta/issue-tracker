package com.issuetracker.dto;

public record AuthResponse(String token, UserDto user) {}
