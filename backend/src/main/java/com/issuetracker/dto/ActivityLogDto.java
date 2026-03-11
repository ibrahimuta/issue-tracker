package com.issuetracker.dto;

import com.issuetracker.model.ActivityLog;
import java.time.Instant;

public record ActivityLogDto(
    Long id,
    Long issueId,
    UserDto user,
    String action,
    String fieldChanged,
    String oldValue,
    String newValue,
    Instant createdAt
) {
    public static ActivityLogDto from(ActivityLog log) {
        return new ActivityLogDto(
            log.getId(),
            log.getIssue().getId(),
            UserDto.from(log.getUser()),
            log.getAction(),
            log.getFieldChanged(),
            log.getOldValue(),
            log.getNewValue(),
            log.getCreatedAt()
        );
    }
}
