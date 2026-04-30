# Issue Tracker MVP

Full-stack Issue Tracker with real-time updates, role-based access, and one-command startup.

## Quick Start

```bash
docker compose up --build
```

Open **http://localhost:4200** and log in:

| Email               | Password   | Role  |
|---------------------|------------|-------|
| admin@example.com   | password   | Admin |
| alice@example.com   | password   | User  |
| bob@example.com     | password   | User  |

> **Port conflict?** Change `4200:80` in `docker-compose.yml` to any open port.

## Tech Stack

| Layer                | Technology                                                  |
|----------------------|-------------------------------------------------------------|
| Frontend             | Angular 20, TypeScript, STOMP.js                            |
| Backend              | Spring Boot 3.5 (Spring 6), Java 17                         |
| Notification service | **Kotlin + Micronaut 4** (sibling microservice — see below) |
| Messaging            | Apache Kafka (KRaft mode, single-node for dev)              |
| Database             | PostgreSQL 16                                               |
| Real-time UI         | WebSocket (STOMP over SockJS)                               |
| Container            | Docker + docker-compose                                     |

### Microservices in this repo

```
backend/                Spring Boot — synchronous CRUD, JPA, JWT, WebSocket UI
notification-service/   Kotlin + Micronaut — async SLA breach detection over Kafka
frontend/               Angular 20 — UI for the above
```

The **`notification-service`** consumes issue lifecycle events the Spring Boot backend publishes to a Kafka `issue-events` topic, evaluates them against SLA rules (CRITICAL unassigned, HIGH unassigned at creation, HIGH open > 24h), and publishes `IssueAlert` records to an `issue-alerts` topic. Built as a deliberate side-by-side Spring Boot vs Micronaut comparison in one repo — see [notification-service/README.md](notification-service/README.md) for the architecture diagram, framework comparison table, and SLA rule details.

## What's Included

- **Auth** — JWT signup/login, protected routes, ADMIN/USER roles
- **Projects** — CRUD, rename, cascade delete (admin-only), Kanban board with drag-and-drop
- **Issues** — CRUD, status/priority/assignee/tags, server-side filtering (6 params), pagination, sorting
- **Comments** — Threaded comments per issue with real-time updates
- **Activity log** — Field-level change tracking (who changed what, old/new values)
- **Real-time** — WebSocket broadcasting on issue/comment changes (no refresh needed)
- **Event-driven** — Kafka `issue-events` topic populated on every issue create/update; consumed by the Micronaut notification-service for SLA evaluation
- **Dashboard** — Stats overview with donut/bar charts, recent issues, assigned-to-you panel
- **Dark mode** — System-aware theme toggle with smooth transitions, persisted in localStorage
- **UI** — Branded auth pages, priority pills, stat strips, loading skeletons, toast notifications, page transitions, micro-animations
- **Tests** — 16 passing (unit + integration), Bean Validation, global error handler
- **Seed data** — 3 users, 2 projects, 14 issues, 5 tags

See the in-app **[About page](http://localhost:4200/about)** for the full changelog, API reference, and quick start.

## Architecture

### Backend (Spring Boot 3.5)
- **Layered**: Controller → Service → Repository (Spring Data JPA)
- **Auth**: JWT (stateless sessions, BCrypt, 24h expiry) + Spring Security
- **Real-time**: STOMP over SockJS — broadcasts on `/topic/issues/{id}` and `/topic/projects/{id}/issues`
- **API**: RESTful, Spring Data `Pageable` for pagination, JPQL for multi-filter queries

### Frontend (Angular 20)
- **Standalone components** with lazy-loaded routes
- **Signals** for reactive auth state
- **Functional auth guard** and HTTP interceptor for JWT
- **WebSocket client** for live issue/comment updates

### Data Model: PostgreSQL (Relational)

**Why relational?**
- Natural FK relationships: users → projects → issues → comments/activity
- ACID guarantees for concurrent issue updates
- Robust indexing for filtered queries

**Indexes:** B-tree on `issues.status`, `issues.priority`, `issues.assignee_id`, `issues.project_id`, `comments.issue_id`, `activity_log.issue_id`

## API Endpoints

| Method | Endpoint                     | Description               | Auth   |
|--------|------------------------------|---------------------------|--------|
| POST   | `/api/auth/signup`           | Register new user         | Public |
| POST   | `/api/auth/login`            | Login, returns JWT        | Public |
| GET    | `/api/projects`              | List projects (paginated) | Token  |
| GET    | `/api/projects/:id`          | Get project by ID         | Token  |
| POST   | `/api/projects`              | Create project            | Token  |
| PUT    | `/api/projects/:id`          | Update project            | Token  |
| DELETE | `/api/projects/:id`          | Delete project            | Admin  |
| GET    | `/api/issues`                | List issues (filtered)    | Token  |
| GET    | `/api/issues/:id`            | Get issue by ID           | Token  |
| POST   | `/api/issues`                | Create issue              | Token  |
| PUT    | `/api/issues/:id`            | Update issue              | Token  |
| DELETE | `/api/issues/:id`            | Delete issue              | Token  |
| GET    | `/api/issues/:id/comments`   | List comments             | Token  |
| POST   | `/api/issues/:id/comments`   | Add comment               | Token  |
| GET    | `/api/issues/:id/activity`   | Activity log              | Token  |
| GET    | `/api/tags`                  | List all tags             | Token  |
| GET    | `/api/users`                 | List all users            | Token  |
| GET    | `/api/users/me`              | Get current user          | Token  |

**Filters:** `?status=OPEN&priority=HIGH&assigneeId=1&tag=bug&search=auth&sort=createdAt,desc&page=0&size=20`

## Trade-offs

- **JWT in localStorage** vs httpOnly cookies — simpler, but XSS-vulnerable; production should use httpOnly cookies + CSRF
- **LIKE-based text search** vs full-text — adequate for MVP; would use PostgreSQL tsvector + GIN at scale
- **Hibernate ddl-auto=update** vs migrations — faster dev; production needs Flyway/Liquibase
- **In-memory STOMP broker** vs external — no extra infra; would use RabbitMQ/Redis for horizontal scaling
- **H2 for tests** vs Testcontainers — faster execution, but misses Postgres-specific behavior

## If I Had 2 More Days

- OAuth integration (Google/GitHub)
- File attachments on issues (S3)
- ~~Email notifications on assignment/status changes~~ → became the [Micronaut notification-service](notification-service/) (consumes Kafka `issue-events`, emits SLA breach alerts)
- Full-text search with PostgreSQL tsvector + GIN
- Flyway migrations instead of ddl-auto
- Testcontainers for integration tests (Spring Boot side + the Kafka wiring on the Micronaut side)
- E2E tests with Playwright
- CI/CD pipeline with GitHub Actions
- Rate limiting and input sanitization
- Schema registry + Avro for the Kafka events

## Local Development (Without Docker)

```bash
# Terminal 1: PostgreSQL
docker compose up db

# Terminal 2: Backend
cd backend && mvn spring-boot:run

# Terminal 3: Frontend (proxies /api to :8080)
cd frontend && nvm use 22 && npm install && npm start
```

Frontend: http://localhost:4200 | Backend: http://localhost:8080
