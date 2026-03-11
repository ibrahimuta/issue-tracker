package com.issuetracker.controller;

import com.issuetracker.dto.IssueDto;
import com.issuetracker.dto.IssueRequest;
import com.issuetracker.model.User;
import com.issuetracker.service.IssueService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/issues")
public class IssueController {

    private final IssueService issueService;

    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    @GetMapping
    public Page<IssueDto> findAll(
            @RequestParam(required = false) Long projectId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) Long assigneeId,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) String search,
            Pageable pageable) {
        return issueService.findWithFilters(projectId, status, priority, assigneeId, tag, search, pageable);
    }

    @GetMapping("/{id}")
    public IssueDto findById(@PathVariable Long id) {
        return issueService.findById(id);
    }

    @PostMapping
    public ResponseEntity<IssueDto> create(@Valid @RequestBody IssueRequest request,
                                           @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(issueService.create(request, user));
    }

    @PutMapping("/{id}")
    public IssueDto update(@PathVariable Long id, @RequestBody IssueRequest request,
                           @AuthenticationPrincipal User user) {
        return issueService.update(id, request, user);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        issueService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
