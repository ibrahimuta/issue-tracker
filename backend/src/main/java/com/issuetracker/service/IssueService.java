package com.issuetracker.service;

import com.issuetracker.dto.IssueDto;
import com.issuetracker.dto.IssueRequest;
import com.issuetracker.event.IssueEvent;
import com.issuetracker.event.IssueEventPublisher;
import com.issuetracker.model.*;
import com.issuetracker.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class IssueService {

    private final IssueRepository issueRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final TagRepository tagRepository;
    private final ActivityLogRepository activityLogRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final IssueEventPublisher eventPublisher;

    public IssueService(IssueRepository issueRepository, ProjectRepository projectRepository,
                        UserRepository userRepository, TagRepository tagRepository,
                        ActivityLogRepository activityLogRepository,
                        SimpMessagingTemplate messagingTemplate,
                        IssueEventPublisher eventPublisher) {
        this.issueRepository = issueRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.tagRepository = tagRepository;
        this.activityLogRepository = activityLogRepository;
        this.messagingTemplate = messagingTemplate;
        this.eventPublisher = eventPublisher;
    }

    public Page<IssueDto> findWithFilters(Long projectId, String status, String priority,
                                           Long assigneeId, String tag, String search,
                                           Pageable pageable) {
        return issueRepository.findWithFilters(projectId, status, priority, assigneeId, tag, search, pageable)
                .map(IssueDto::from);
    }

    public IssueDto findById(Long id) {
        return IssueDto.from(issueRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Issue not found")));
    }

    public IssueDto create(IssueRequest request, User currentUser) {
        Project project = projectRepository.findById(request.projectId())
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));

        Issue issue = new Issue();
        issue.setTitle(request.title());
        issue.setDescription(request.description());
        issue.setProject(project);

        if (request.priority() != null) {
            issue.setPriority(Issue.Priority.valueOf(request.priority()));
        }
        if (request.assigneeId() != null) {
            issue.setAssignee(userRepository.findById(request.assigneeId())
                    .orElseThrow(() -> new IllegalArgumentException("Assignee not found")));
        }
        if (request.tags() != null) {
            issue.setTags(resolveTags(request.tags()));
        }

        issue = issueRepository.save(issue);

        activityLogRepository.save(new ActivityLog(issue, currentUser, "CREATED", null, null, null));

        IssueDto dto = IssueDto.from(issue);
        messagingTemplate.convertAndSend("/topic/projects/" + project.getId() + "/issues", dto);
        eventPublisher.publish(IssueEvent.created(dto));
        return dto;
    }

    public IssueDto update(Long id, IssueRequest request, User currentUser) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Issue not found"));

        if (request.title() != null && !request.title().equals(issue.getTitle())) {
            logChange(issue, currentUser, "title", issue.getTitle(), request.title());
            issue.setTitle(request.title());
        }
        if (request.description() != null && !request.description().equals(issue.getDescription())) {
            logChange(issue, currentUser, "description", issue.getDescription(), request.description());
            issue.setDescription(request.description());
        }
        if (request.status() != null) {
            Issue.Status newStatus = Issue.Status.valueOf(request.status());
            if (newStatus != issue.getStatus()) {
                logChange(issue, currentUser, "status", issue.getStatus().name(), newStatus.name());
                issue.setStatus(newStatus);
            }
        }
        if (request.priority() != null) {
            Issue.Priority newPriority = Issue.Priority.valueOf(request.priority());
            if (newPriority != issue.getPriority()) {
                logChange(issue, currentUser, "priority", issue.getPriority().name(), newPriority.name());
                issue.setPriority(newPriority);
            }
        }
        if (request.assigneeId() != null) {
            Long oldAssigneeId = issue.getAssignee() != null ? issue.getAssignee().getId() : null;
            if (!request.assigneeId().equals(oldAssigneeId)) {
                User newAssignee = userRepository.findById(request.assigneeId())
                        .orElseThrow(() -> new IllegalArgumentException("Assignee not found"));
                logChange(issue, currentUser, "assignee",
                        oldAssigneeId != null ? oldAssigneeId.toString() : null,
                        request.assigneeId().toString());
                issue.setAssignee(newAssignee);
            }
        }
        if (request.tags() != null) {
            issue.setTags(resolveTags(request.tags()));
        }

        issue = issueRepository.save(issue);

        IssueDto dto = IssueDto.from(issue);
        messagingTemplate.convertAndSend("/topic/issues/" + id, dto);
        messagingTemplate.convertAndSend("/topic/projects/" + issue.getProject().getId() + "/issues", dto);
        eventPublisher.publish(IssueEvent.updated(dto));
        return dto;
    }

    public void delete(Long id) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Issue not found"));
        Long projectId = issue.getProject().getId();
        issueRepository.delete(issue);
        messagingTemplate.convertAndSend("/topic/projects/" + projectId + "/issues",
                java.util.Map.of("deleted", id));
    }

    private void logChange(Issue issue, User user, String field, String oldVal, String newVal) {
        activityLogRepository.save(new ActivityLog(issue, user, "UPDATED", field, oldVal, newVal));
    }

    private Set<Tag> resolveTags(Set<String> tagNames) {
        Set<Tag> tags = new HashSet<>();
        for (String name : tagNames) {
            Tag tag = tagRepository.findByName(name).orElseGet(() -> tagRepository.save(new Tag(name)));
            tags.add(tag);
        }
        return tags;
    }
}
