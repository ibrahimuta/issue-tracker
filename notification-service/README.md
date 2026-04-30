# notification-service

Event-driven SLA breach detector for the Issue Tracker. Sits beside the Spring Boot backend, consumes issue lifecycle events from Kafka, evaluates them against SLA rules, and publishes alerts on a separate topic.

Built deliberately as a **Kotlin + Micronaut 4** sibling to the existing Spring Boot service so the two frameworks could be compared side-by-side in one repo.

## Why a second framework in the same repo?

The Spring Boot backend handles synchronous user-driven CRUD. SLA evaluation is asynchronous, fan-in/fan-out, and benefits from being decoupled — restarting the breach-detector should never affect issue creation latency. So instead of bolting another `@Async` queue onto the monolith, I made it a separate microservice. Picking Micronaut (rather than another Spring Boot service) was a learning call: I wanted hands-on with Micronaut's compile-time DI / AOT model after years of Spring runtime reflection.

### Spring Boot vs Micronaut, observed in this repo

| Dimension              | Spring Boot (`/backend`)            | Micronaut (`/notification-service`) |
|------------------------|-------------------------------------|-------------------------------------|
| DI / AOP wiring        | Runtime reflection (CGLIB proxies)  | Compile-time (KSP processors)       |
| Cold-start             | ~3–4s on this hardware              | sub-second after JIT warmup         |
| Kafka client style     | `KafkaTemplate.send(...)`           | `@KafkaClient` interface, `@Topic`  |
| Kafka consumer style   | `@KafkaListener` (Spring)           | `@KafkaListener` (Micronaut, AOT-generated) |
| Config binding         | `@Value` / `@ConfigurationProperties` | `@Value` / `@ConfigurationProperties` (no reflection at runtime) |
| Observability          | Spring Boot Actuator + Micrometer   | Micronaut Management + Micrometer   |

## Architecture

```
┌──────────┐  REST   ┌──────────────────┐
│ frontend │────────▶│   backend        │
│ Angular  │         │ Spring Boot 3.5  │
└──────────┘         │ Java 17 + JPA    │
                     └────────┬─────────┘
                              │ publishes
                              │ IssueEvent
                              ▼
                  ┌────────────────────────┐
                  │  Kafka  issue-events   │
                  └───────────┬────────────┘
                              │ consumes
                              ▼
                  ┌────────────────────────┐
                  │  notification-service  │
                  │  Kotlin + Micronaut 4  │
                  │  ┌──────────────────┐  │
                  │  │  SlaTracker      │  │  pure rule evaluation
                  │  └──────────────────┘  │  (deterministic, unit-tested)
                  │  ┌──────────────────┐  │
                  │  │  AlertPublisher  │  │  @KafkaClient interface
                  │  └──────────────────┘  │
                  └───────────┬────────────┘
                              │ publishes
                              │ IssueAlert
                              ▼
                  ┌────────────────────────┐
                  │  Kafka  issue-alerts   │  (downstream: email,
                  └────────────────────────┘   pager, dashboard...)
```

## SLA rules

| Rule                                      | Trigger                                   |
|-------------------------------------------|-------------------------------------------|
| `CRITICAL_UNASSIGNED`                     | Any event with `priority=CRITICAL`, no assignee |
| `HIGH_UNASSIGNED_AT_CREATION`             | `CREATED` event, `priority=HIGH`, no assignee |
| `HIGH_OPEN_TOO_LONG`                      | `priority=HIGH`, `status=OPEN`, age > `app.sla.high-open-hours` (default 24h) |

Rules live in [`SlaTracker.kt`](src/main/kotlin/com/issuetracker/notifications/domain/SlaTracker.kt) — a pure function that takes an event and returns `IssueAlert?`. No clock dependency in the type signature beyond the injectable `Instant`, so unit tests are deterministic; see [`SlaTrackerTest.kt`](src/test/kotlin/com/issuetracker/notifications/domain/SlaTrackerTest.kt).

## Endpoints

| Path           | What                                                  |
|----------------|-------------------------------------------------------|
| `/health`      | Micronaut Management health check                     |
| `/prometheus`  | Prometheus scrape — counters for events received, malformed, and breaches by reason |

Custom metrics:
- `notification_events_received_total`
- `notification_events_malformed_total`
- `notification_sla_breaches_total{reason="..."}`

## Running

The whole stack lives in the root `docker-compose.yml`:

```bash
docker compose up --build
```

That brings up Postgres, Kafka, the Spring Boot backend, this service, and the Angular frontend. Create a HIGH or CRITICAL issue via the UI without an assignee, then watch this service's logs:

```
SLA breach: HIGH issue 14 created without assignee (reason=HIGH_UNASSIGNED_AT_CREATION)
```

Or scrape metrics directly:

```bash
curl localhost:8090/prometheus | grep notification_
```

## Running just this module locally

Requires JDK 21 and Gradle 8.10+ on `PATH`:

```bash
gradle test           # unit tests for SlaTracker rules
gradle run            # boot the service against KAFKA_BOOTSTRAP=localhost:9092
```

## What I'd add next

- **Testcontainers integration test** spinning up a real Kafka broker, publishing an `IssueEvent`, asserting an `IssueAlert` lands on `issue-alerts`. The pure-function `SlaTracker` is unit-tested today; the wiring around it is not.
- **Schema registry + Avro** for the events. JSON-over-Kafka is fine for a side project but doesn't enforce contracts across services.
- **Consumer offset commit strategy** — currently relying on auto-commit; for at-least-once with idempotent downstream delivery, switch to manual commit and dedupe by `(issueId, reason)` over a sliding window.
- **Dead-letter topic** for malformed events instead of dropping them.
- **Distributed tracing** (`micronaut-tracing` + OpenTelemetry) so a slow alert can be traced back to the originating REST request.
