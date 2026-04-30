package com.issuetracker.notifications.domain

import io.micronaut.serde.annotation.Serdeable
import java.time.Instant

@Serdeable
data class IssueEvent(
    val eventType: String,
    val issueId: Long,
    val projectId: Long,
    val projectName: String?,
    val title: String,
    val status: String,
    val priority: String,
    val assigneeId: Long?,
    val tags: Set<String> = emptySet(),
    val occurredAt: Instant
)
