# Backend — Spring Boot 3.5

## Setup

Requires JDK 17 and a running PostgreSQL instance (or use `podman compose up db`).

```bash
mvn spring-boot:run    # Dev server at http://localhost:8080
```

## Tests

```bash
mvn test                         # All 16 tests (unit + integration)
mvn test -Dtest=AuthServiceTest  # Single test class
```

Tests use H2 in-memory database via the `test` profile (`application-test.yml`).

## Project Structure

```
src/main/java/com/issuetracker/
├── config/         # SecurityConfig, WebSocketConfig, GlobalExceptionHandler
├── controller/     # REST controllers (Auth, Project, Issue, Comment, ActivityLog, User)
├── dto/            # Request/response records
├── model/          # JPA entities (User, Project, Issue, Comment, Tag, ActivityLog)
├── repository/     # Spring Data JPA repositories (includes JPQL filtered query)
├── security/       # JwtTokenProvider, JwtAuthenticationFilter
└── service/        # Business logic (auth, project, issue, comment, activity log)
```

## Key Patterns

- **Layered architecture:** Controller → Service → Repository
- **JWT auth:** Stateless sessions, BCrypt password hashing, 24h token expiry
- **WebSocket:** STOMP over SockJS, broadcasts on `/topic/issues/{id}` and `/topic/projects/{id}/issues`
- **Filtering:** JPQL query with optional filters (status, priority, assignee, tag, text search) + Spring `Pageable`
- **Activity log:** Automatic field-level change tracking on issue updates
- **Validation:** Bean Validation (`@Valid`) with structured error responses via `GlobalExceptionHandler`
