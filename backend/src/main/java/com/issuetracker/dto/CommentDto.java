package com.issuetracker.dto;

import com.issuetracker.model.Comment;
import java.time.Instant;

public record CommentDto(Long id, Long issueId, UserDto author, String body, Instant createdAt) {
    public static CommentDto from(Comment comment) {
        return new CommentDto(
            comment.getId(),
            comment.getIssue().getId(),
            UserDto.from(comment.getAuthor()),
            comment.getBody(),
            comment.getCreatedAt()
        );
    }
}
