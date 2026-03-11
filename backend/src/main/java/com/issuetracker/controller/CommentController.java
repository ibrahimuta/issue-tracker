package com.issuetracker.controller;

import com.issuetracker.dto.CommentDto;
import com.issuetracker.dto.CommentRequest;
import com.issuetracker.model.User;
import com.issuetracker.service.CommentService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/issues/{issueId}/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @GetMapping
    public Page<CommentDto> findByIssueId(@PathVariable Long issueId, Pageable pageable) {
        return commentService.findByIssueId(issueId, pageable);
    }

    @PostMapping
    public ResponseEntity<CommentDto> create(@PathVariable Long issueId,
                                              @Valid @RequestBody CommentRequest request,
                                              @AuthenticationPrincipal User author) {
        return ResponseEntity.ok(commentService.create(issueId, request, author));
    }
}
