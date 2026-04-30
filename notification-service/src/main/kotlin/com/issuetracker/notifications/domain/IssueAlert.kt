package com.issuetracker.notifications.domain

import io.micronaut.serde.annotation.Serdeable
import java.time.Instant

@Serdeable
data class IssueAlert(
    val issueId: Long,
    val projectId: Long,
    val priority: String,
    val reason: BreachReason,
    val message: String,
    val detectedAt: Instant
)

enum class BreachReason {
    CRITICAL_UNASSIGNED,
    HIGH_UNASSIGNED_AT_CREATION,
    HIGH_OPEN_TOO_LONG
}
