package com.issuetracker.dto;

import com.issuetracker.model.Issue;
import java.time.Instant;
import java.util.Set;
import java.util.stream.Collectors;

public record IssueDto(
    Long id,
    String title,
    String description,
    String status,
    String priority,
    Long projectId,
    String projectName,
    UserDto assignee,
    Set<String> tags,
    Instant createdAt,
    Instant updatedAt
) {
    public static IssueDto from(Issue issue) {
        return new IssueDto(
            issue.getId(),
            issue.getTitle(),
            issue.getDescription(),
            issue.getStatus().name(),
            issue.getPriority().name(),
            issue.getProject().getId(),
            issue.getProject().getName(),
            issue.getAssignee() != null ? UserDto.from(issue.getAssignee()) : null,
            issue.getTags().stream().map(t -> t.getName()).collect(Collectors.toSet()),
            issue.getCreatedAt(),
            issue.getUpdatedAt()
        );
    }
}
