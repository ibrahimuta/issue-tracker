package com.issuetracker.notifications.metrics

import io.micrometer.core.instrument.Counter
import io.micrometer.core.instrument.MeterRegistry
import jakarta.annotation.PostConstruct
import jakarta.inject.Singleton

@Singleton
class NotificationMetrics(private val registry: MeterRegistry) {

    private lateinit var eventsReceived: Counter
    private lateinit var eventsMalformed: Counter
    private val breachCounters = mutableMapOf<String, Counter>()

    @PostConstruct
    fun init() {
        eventsReceived = Counter.builder("notification.events.received")
            .description("Total issue events consumed from Kafka")
            .register(registry)
        eventsMalformed = Counter.builder("notification.events.malformed")
            .description("Events dropped due to deserialization failure")
            .register(registry)
    }

    fun eventReceived() = eventsReceived.increment()
    fun eventMalformed() = eventsMalformed.increment()

    fun breachDetected(reason: String) {
        breachCounters.getOrPut(reason) {
            Counter.builder("notification.sla.breaches")
                .description("SLA breaches detected, tagged by reason")
                .tag("reason", reason)
                .register(registry)
        }.increment()
    }
}
