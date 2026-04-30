package com.issuetracker.notifications.consumer

import com.fasterxml.jackson.databind.ObjectMapper
import com.issuetracker.notifications.domain.IssueEvent
import com.issuetracker.notifications.domain.SlaTracker
import com.issuetracker.notifications.metrics.NotificationMetrics
import com.issuetracker.notifications.publisher.AlertPublisher
import io.micronaut.configuration.kafka.annotation.KafkaListener
import io.micronaut.configuration.kafka.annotation.OffsetReset
import io.micronaut.configuration.kafka.annotation.Topic
import org.slf4j.LoggerFactory

@KafkaListener(
    groupId = "notification-service",
    offsetReset = OffsetReset.EARLIEST
)
class IssueEventConsumer(
    private val slaTracker: SlaTracker,
    private val alertPublisher: AlertPublisher,
    private val metrics: NotificationMetrics,
    private val objectMapper: ObjectMapper
) {
    private val log = LoggerFactory.getLogger(IssueEventConsumer::class.java)

    @Topic("\${app.topics.issues}")
    fun receive(payload: String) {
        metrics.eventReceived()
        val event = try {
            objectMapper.readValue(payload, IssueEvent::class.java)
        } catch (ex: Exception) {
            log.warn("Skipping malformed event: {}", ex.message)
            metrics.eventMalformed()
            return
        }

        log.debug("Consumed {} event for issue {}", event.eventType, event.issueId)
        val alert = slaTracker.evaluate(event)
        if (alert != null) {
            metrics.breachDetected(alert.reason.name)
            alertPublisher.send(alert.issueId, alert)
            log.info("SLA breach: {} (reason={})", alert.message, alert.reason)
        }
    }
}
