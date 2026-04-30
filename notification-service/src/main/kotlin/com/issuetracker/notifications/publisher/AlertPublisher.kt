package com.issuetracker.notifications.publisher

import com.issuetracker.notifications.domain.IssueAlert
import io.micronaut.configuration.kafka.annotation.KafkaClient
import io.micronaut.configuration.kafka.annotation.KafkaKey
import io.micronaut.configuration.kafka.annotation.Topic
import io.micronaut.context.annotation.Value

@KafkaClient
interface AlertPublisher {

    @Topic("\${app.topics.alerts}")
    fun send(@KafkaKey issueId: Long, alert: IssueAlert)
}
