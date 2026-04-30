package com.issuetracker.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class IssueEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(IssueEventPublisher.class);

    private final KafkaTemplate<String, IssueEvent> kafkaTemplate;
    private final String topic;
    private final boolean enabled;

    public IssueEventPublisher(
        KafkaTemplate<String, IssueEvent> kafkaTemplate,
        @Value("${app.events.topic}") String topic,
        @Value("${app.events.enabled}") boolean enabled
    ) {
        this.kafkaTemplate = kafkaTemplate;
        this.topic = topic;
        this.enabled = enabled;
    }

    public void publish(IssueEvent event) {
        if (!enabled) return;
        // Key by issue id so events for the same issue land on the same partition
        // and downstream consumers preserve per-issue ordering.
        String key = String.valueOf(event.issueId());
        kafkaTemplate.send(topic, key, event).whenComplete((result, ex) -> {
            if (ex != null) {
                log.warn("Failed to publish issue event {} for issue {}: {}",
                    event.eventType(), event.issueId(), ex.getMessage());
            }
        });
    }
}
