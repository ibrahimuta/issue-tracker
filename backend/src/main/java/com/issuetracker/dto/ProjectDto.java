package com.issuetracker.dto;

import com.issuetracker.model.Project;
import java.time.Instant;

public record ProjectDto(Long id, String name, UserDto owner, Instant createdAt) {
    public static ProjectDto from(Project project) {
        return new ProjectDto(
            project.getId(),
            project.getName(),
            UserDto.from(project.getOwner()),
            project.getCreatedAt()
        );
    }
}
