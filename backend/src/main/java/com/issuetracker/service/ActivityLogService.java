package com.issuetracker.service;

import com.issuetracker.dto.ActivityLogDto;
import com.issuetracker.repository.ActivityLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    public ActivityLogService(ActivityLogRepository activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }

    public List<ActivityLogDto> findByIssueId(Long issueId) {
        return activityLogRepository.findByIssueIdOrderByCreatedAtDesc(issueId)
                .stream().map(ActivityLogDto::from).toList();
    }
}
