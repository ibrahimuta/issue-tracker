# Issue Tracker MVP

A full-stack Issue Tracker application with real-time updates and role-based access.

See the in-app **[About page](http://localhost:4201/about)** for the full feature list, changelog, and API reference.

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | Angular 20, TypeScript, STOMP.js        |
| Backend    | Spring Boot 3.5 (Spring 6), Java 17     |
| Database   | PostgreSQL 16                           |
| Real-time  | WebSocket (STOMP over SockJS)           |
| Container  | Podman + docker-compose                 |

## Quick Start (Single Command)

```bash
podman compose up --build
```

This starts:
- **PostgreSQL** on port 5432
- **Backend API** on port 8080
- **Frontend** on port 4201 (http://localhost:4201)

### Seed Data

The app auto-seeds on first run with:
- 3 users: `admin@example.com`, `alice@example.com`, `bob@example.com` (password: `password` for all — bcrypt hash)
- 2 projects with sample issues
- 5 tags: bug, feature, enhancement, documentation, urgent

### Local Development

```bash
# Terminal 1: Start PostgreSQL
podman compose up db

# Terminal 2: Backend
cd backend && mvn spring-boot:run

# Terminal 3: Frontend (proxies /api to :8080)
cd frontend && npm start
```

Frontend: http://localhost:4200 | Backend API: http://localhost:8080

## Architecture

### Backend (Spring Boot 3.5)
- **Layered**: Controller → Service → Repository (Spring Data JPA)
- **Auth**: JWT-based (signup/login), Spring Security with stateless sessions
- **Real-time**: STOMP over SockJS — broadcasts on issue/comment changes
- **API**: RESTful, Spring Data `Pageable` for pagination, JPQL for filtered queries

### Frontend (Angular 20)
- **Standalone components** with lazy-loaded routes
- **Signals** for auth state management
- **Functional auth guard** and HTTP interceptor for JWT
- **WebSocket client** for live issue updates

### Data Model Choice: PostgreSQL (Relational)

**Why relational?**
- Natural relationships: users → projects → issues → comments/activity
- Strong ACID guarantees for concurrent issue updates
- Robust indexing for filtered queries (status, priority, assignee, text search)

**Indexing strategy:**
- B-tree indexes on `issues.status`, `issues.priority`, `issues.assignee_id`, `issues.project_id`
- B-tree indexes on `comments.issue_id`, `activity_log.issue_id`
- LIKE-based text search on `issues.title` (adequate for MVP; would use GIN/tsvector for scale)

## API Endpoints

| Method | Endpoint                          | Description                    |
|--------|-----------------------------------|--------------------------------|
| POST   | `/api/auth/signup`                | Register new user              |
| POST   | `/api/auth/login`                 | Login, returns JWT             |
| GET    | `/api/projects`                   | List projects (paginated)      |
| GET    | `/api/projects/:id`               | Get project by ID              |
| POST   | `/api/projects`                   | Create project                 |
| PUT    | `/api/projects/:id`               | Update project                 |
| DELETE | `/api/projects/:id`               | Delete project                 |
| GET    | `/api/issues`                     | List issues (filtered, paged)  |
| GET    | `/api/issues/:id`                 | Get issue by ID                |
| POST   | `/api/issues`                     | Create issue                   |
| PUT    | `/api/issues/:id`                 | Update issue                   |
| DELETE | `/api/issues/:id`                 | Delete issue                   |
| GET    | `/api/issues/:id/comments`        | List comments for issue        |
| POST   | `/api/issues/:id/comments`        | Add comment                    |
| GET    | `/api/issues/:id/activity`        | Get activity log                |
| GET    | `/api/tags`                       | List all tags                  |
| GET    | `/api/users`                      | List all users                 |
| GET    | `/api/users/me`                   | Get current user               |

**Issue filters**: `?status=OPEN&priority=HIGH&assigneeId=1&tag=bug&search=auth&sort=createdAt,desc&page=0&size=20`

## Trade-offs

- **JWT in localStorage** vs httpOnly cookies: Simpler implementation, but XSS-vulnerable. For production, use httpOnly cookies with CSRF protection.
- **LIKE-based text search** vs full-text search: Simpler to implement, works for MVP scale. Would switch to PostgreSQL tsvector + GIN index for larger datasets.
- **Hibernate ddl-auto=update** vs migrations: Faster for development. Production should use Flyway/Liquibase for versioned migrations.
- **In-memory STOMP broker** vs external broker: Simple, no extra infrastructure. Would use RabbitMQ/Redis for horizontal scaling.
- **H2 for tests** vs Testcontainers: Faster test execution, but doesn't catch Postgres-specific behavior.

## If I Had 2 More Days

- **OAuth integration** (Google/GitHub) as alternative login
- **Drag-and-drop Kanban board** for visual issue management
- **File attachments** on issues using S3-compatible storage
- **Email notifications** on issue assignment/status changes
- **Full-text search** with PostgreSQL tsvector and GIN indexes
- **Flyway migrations** instead of ddl-auto for production-grade schema management
- **Testcontainers** for integration tests against real PostgreSQL
- **E2E tests** with Playwright/Cypress
- **CI/CD pipeline** with GitHub Actions
- **Rate limiting** and input sanitization for production hardening
