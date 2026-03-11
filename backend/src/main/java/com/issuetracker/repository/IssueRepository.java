package com.issuetracker.repository;

import com.issuetracker.model.Issue;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface IssueRepository extends JpaRepository<Issue, Long> {

    @Query("""
        SELECT DISTINCT i FROM Issue i
        LEFT JOIN i.tags t
        WHERE (:projectId IS NULL OR i.project.id = :projectId)
          AND (:status IS NULL OR CAST(i.status AS string) = :status)
          AND (:priority IS NULL OR CAST(i.priority AS string) = :priority)
          AND (:assigneeId IS NULL OR i.assignee.id = :assigneeId)
          AND (:tag IS NULL OR t.name = :tag)
          AND (:search IS NULL OR LOWER(i.title) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')))
    """)
    Page<Issue> findWithFilters(
        @Param("projectId") Long projectId,
        @Param("status") String status,
        @Param("priority") String priority,
        @Param("assigneeId") Long assigneeId,
        @Param("tag") String tag,
        @Param("search") String search,
        Pageable pageable
    );
}
