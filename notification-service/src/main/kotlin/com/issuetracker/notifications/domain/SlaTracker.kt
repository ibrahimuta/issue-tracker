package com.issuetracker.notifications.domain

import jakarta.inject.Singleton
import io.micronaut.context.annotation.Value
import java.time.Duration
import java.time.Instant

/**
 * Pure rule-based SLA evaluation. No I/O, no clock dependency beyond what's
 * passed in — keeps this trivially unit-testable.
 *
 * Rules:
 *  - CRITICAL + unassigned: breach immediately on any event
 *  - HIGH  + unassigned + CREATED event: breach (the "sat in queue" case)
 *  - HIGH  + still OPEN  + age > N hours: breach (configurable, default 24h)
 */
@Singleton
class SlaTracker(
    @Value("\${app.sla.high-open-hours:24}") private val highOpenHours: Long
) {
    fun evaluate(event: IssueEvent, now: Instant = Instant.now()): IssueAlert? {
        val priority = event.priority
        val unassigned = event.assigneeId == null

        if (priority == "CRITICAL" && unassigned) {
            return alert(event, BreachReason.CRITICAL_UNASSIGNED,
                "CRITICAL issue ${event.issueId} has no assignee", now)
        }

        if (priority == "HIGH" && unassigned && event.eventType == "CREATED") {
            return alert(event, BreachReason.HIGH_UNASSIGNED_AT_CREATION,
                "HIGH issue ${event.issueId} created without assignee", now)
        }

        if (priority == "HIGH" && event.status == "OPEN") {
            val age = Duration.between(event.occurredAt, now)
            if (age >= Duration.ofHours(highOpenHours)) {
                return alert(event, BreachReason.HIGH_OPEN_TOO_LONG,
                    "HIGH issue ${event.issueId} open for ${age.toHours()}h (>${highOpenHours}h SLA)",
                    now)
            }
        }

        return null
    }

    private fun alert(e: IssueEvent, reason: BreachReason, msg: String, at: Instant) =
        IssueAlert(e.issueId, e.projectId, e.priority, reason, msg, at)
}
