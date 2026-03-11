package com.issuetracker.service;

import com.issuetracker.dto.CommentDto;
import com.issuetracker.dto.CommentRequest;
import com.issuetracker.model.*;
import com.issuetracker.repository.ActivityLogRepository;
import com.issuetracker.repository.CommentRepository;
import com.issuetracker.repository.IssueRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CommentService {

    private final CommentRepository commentRepository;
    private final IssueRepository issueRepository;
    private final ActivityLogRepository activityLogRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public CommentService(CommentRepository commentRepository, IssueRepository issueRepository,
                          ActivityLogRepository activityLogRepository,
                          SimpMessagingTemplate messagingTemplate) {
        this.commentRepository = commentRepository;
        this.issueRepository = issueRepository;
        this.activityLogRepository = activityLogRepository;
        this.messagingTemplate = messagingTemplate;
    }

    public Page<CommentDto> findByIssueId(Long issueId, Pageable pageable) {
        return commentRepository.findByIssueIdOrderByCreatedAtAsc(issueId, pageable).map(CommentDto::from);
    }

    public CommentDto create(Long issueId, CommentRequest request, User author) {
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new IllegalArgumentException("Issue not found"));

        Comment comment = new Comment(issue, author, request.body());
        comment = commentRepository.save(comment);

        activityLogRepository.save(new ActivityLog(issue, author, "COMMENTED", null, null, request.body()));

        CommentDto dto = CommentDto.from(comment);
        messagingTemplate.convertAndSend("/topic/issues/" + issueId + "/comments", dto);
        return dto;
    }
}
