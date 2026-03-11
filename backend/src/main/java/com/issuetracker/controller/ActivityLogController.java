package com.issuetracker.controller;

import com.issuetracker.dto.ActivityLogDto;
import com.issuetracker.service.ActivityLogService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/issues/{issueId}/activity")
public class ActivityLogController {

    private final ActivityLogService activityLogService;

    public ActivityLogController(ActivityLogService activityLogService) {
        this.activityLogService = activityLogService;
    }

    @GetMapping
    public List<ActivityLogDto> findByIssueId(@PathVariable Long issueId) {
        return activityLogService.findByIssueId(issueId);
    }
}
