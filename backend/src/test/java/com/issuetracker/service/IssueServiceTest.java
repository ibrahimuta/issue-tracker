package com.issuetracker.service;

import com.issuetracker.dto.IssueDto;
import com.issuetracker.dto.IssueRequest;
import com.issuetracker.event.IssueEventPublisher;
import com.issuetracker.model.*;
import com.issuetracker.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class IssueServiceTest {

    @Mock private IssueRepository issueRepository;
    @Mock private ProjectRepository projectRepository;
    @Mock private UserRepository userRepository;
    @Mock private TagRepository tagRepository;
    @Mock private ActivityLogRepository activityLogRepository;
    @Mock private SimpMessagingTemplate messagingTemplate;
    @Mock private IssueEventPublisher eventPublisher;

    @InjectMocks
    private IssueService issueService;

    private User testUser;
    private Project testProject;
    private Issue testIssue;

    @BeforeEach
    void setUp() {
        testUser = new User("test@example.com", "hashedpw", "Test User");
        testUser.setId(1L);

        testProject = new Project("Test Project", testUser);
        testProject.setId(1L);

        testIssue = new Issue();
        testIssue.setId(1L);
        testIssue.setTitle("Test Issue");
        testIssue.setDescription("Test description");
        testIssue.setStatus(Issue.Status.OPEN);
        testIssue.setPriority(Issue.Priority.MEDIUM);
        testIssue.setProject(testProject);
    }

    @Test
    void findWithFilters_returnsPagedResults() {
        Page<Issue> page = new PageImpl<>(List.of(testIssue));
        when(issueRepository.findWithFilters(any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(page);

        Page<IssueDto> result = issueService.findWithFilters(null, null, null, null, null, null, PageRequest.of(0, 20));

        assertEquals(1, result.getTotalElements());
        assertEquals("Test Issue", result.getContent().get(0).title());
    }

    @Test
    void findById_returnsIssue() {
        when(issueRepository.findById(1L)).thenReturn(Optional.of(testIssue));

        IssueDto result = issueService.findById(1L);

        assertEquals("Test Issue", result.title());
        assertEquals("OPEN", result.status());
    }

    @Test
    void findById_throwsWhenNotFound() {
        when(issueRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> issueService.findById(99L));
    }

    @Test
    void create_createsIssueAndLogsActivity() {
        IssueRequest request = new IssueRequest("New Issue", "desc", null, "HIGH", 1L, null, null);

        when(projectRepository.findById(1L)).thenReturn(Optional.of(testProject));
        when(issueRepository.save(any(Issue.class))).thenAnswer(inv -> {
            Issue issue = inv.getArgument(0);
            issue.setId(2L);
            issue.setProject(testProject);
            return issue;
        });
        when(activityLogRepository.save(any())).thenReturn(null);

        IssueDto result = issueService.create(request, testUser);

        assertEquals("New Issue", result.title());
        assertEquals("HIGH", result.priority());
        verify(activityLogRepository).save(any(ActivityLog.class));
        verify(messagingTemplate).convertAndSend(eq("/topic/projects/1/issues"), any(IssueDto.class));
    }

    @Test
    void update_tracksFieldChanges() {
        when(issueRepository.findById(1L)).thenReturn(Optional.of(testIssue));
        when(issueRepository.save(any(Issue.class))).thenReturn(testIssue);

        IssueRequest request = new IssueRequest("Updated Title", null, "IN_PROGRESS", null, 1L, null, null);

        issueService.update(1L, request, testUser);

        verify(activityLogRepository, atLeastOnce()).save(any(ActivityLog.class));
        verify(messagingTemplate).convertAndSend(eq("/topic/issues/1"), any(IssueDto.class));
    }
}
