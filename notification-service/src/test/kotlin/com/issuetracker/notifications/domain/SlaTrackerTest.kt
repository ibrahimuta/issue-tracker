package com.issuetracker.notifications.domain

import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import java.time.Duration
import java.time.Instant

class SlaTrackerTest {

    private val tracker = SlaTracker(highOpenHours = 24)
    private val now: Instant = Instant.parse("2026-04-30T12:00:00Z")

    @Test
    fun `critical issue without assignee breaches immediately`() {
        val event = event(priority = "CRITICAL", assigneeId = null, eventType = "UPDATED")

        val alert = tracker.evaluate(event, now)

        assertThat(alert).isNotNull
        assertThat(alert!!.reason).isEqualTo(BreachReason.CRITICAL_UNASSIGNED)
    }

    @Test
    fun `critical issue with assignee does not breach`() {
        val event = event(priority = "CRITICAL", assigneeId = 1L, eventType = "UPDATED")

        assertThat(tracker.evaluate(event, now)).isNull()
    }

    @Test
    fun `high priority created without assignee breaches`() {
        val event = event(priority = "HIGH", assigneeId = null, eventType = "CREATED")

        val alert = tracker.evaluate(event, now)

        assertThat(alert).isNotNull
        assertThat(alert!!.reason).isEqualTo(BreachReason.HIGH_UNASSIGNED_AT_CREATION)
    }

    @Test
    fun `high priority updated without assignee does not trigger creation rule`() {
        val event = event(priority = "HIGH", assigneeId = null, eventType = "UPDATED",
            occurredAt = now.minusSeconds(60))

        // Not the creation rule (it's UPDATED) and not old enough for the open-too-long rule.
        assertThat(tracker.evaluate(event, now)).isNull()
    }

    @Test
    fun `high priority open longer than threshold breaches`() {
        val event = event(priority = "HIGH", status = "OPEN",
            occurredAt = now.minus(Duration.ofHours(25)), assigneeId = 1L,
            eventType = "UPDATED")

        val alert = tracker.evaluate(event, now)

        assertThat(alert).isNotNull
        assertThat(alert!!.reason).isEqualTo(BreachReason.HIGH_OPEN_TOO_LONG)
    }

    @Test
    fun `high priority just under threshold does not breach`() {
        val event = event(priority = "HIGH", status = "OPEN",
            occurredAt = now.minus(Duration.ofHours(23)), assigneeId = 1L,
            eventType = "UPDATED")

        assertThat(tracker.evaluate(event, now)).isNull()
    }

    @Test
    fun `closed high priority issue does not breach on age`() {
        val event = event(priority = "HIGH", status = "CLOSED",
            occurredAt = now.minus(Duration.ofHours(72)), assigneeId = 1L,
            eventType = "UPDATED")

        assertThat(tracker.evaluate(event, now)).isNull()
    }

    @Test
    fun `medium priority issue never breaches`() {
        val event = event(priority = "MEDIUM", assigneeId = null, eventType = "CREATED")

        assertThat(tracker.evaluate(event, now)).isNull()
    }

    private fun event(
        priority: String,
        eventType: String,
        status: String = "OPEN",
        assigneeId: Long? = null,
        occurredAt: Instant = now
    ) = IssueEvent(
        eventType = eventType,
        issueId = 42L,
        projectId = 1L,
        projectName = "Test",
        title = "Sample",
        status = status,
        priority = priority,
        assigneeId = assigneeId,
        tags = emptySet(),
        occurredAt = occurredAt
    )
}
