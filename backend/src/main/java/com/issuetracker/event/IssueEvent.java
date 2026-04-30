package com.issuetracker.event;

import com.issuetracker.dto.IssueDto;

import java.time.Instant;
import java.util.Set;

public record IssueEvent(
    String eventType,
    Long issueId,
    Long projectId,
    String projectName,
    String title,
    String status,
    String priority,
    Long assigneeId,
    Set<String> tags,
    Instant occurredAt
) {
    public static IssueEvent created(IssueDto dto) {
        return of("CREATED", dto);
    }

    public static IssueEvent updated(IssueDto dto) {
        return of("UPDATED", dto);
    }

    private static IssueEvent of(String type, IssueDto dto) {
        return new IssueEvent(
            type,
            dto.id(),
            dto.projectId(),
            dto.projectName(),
            dto.title(),
            dto.status(),
            dto.priority(),
            dto.assignee() != null ? dto.assignee().id() : null,
            dto.tags(),
            Instant.now()
        );
    }
}
