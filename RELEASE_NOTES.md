# Release Notes — Issue Tracker MVP v1.0.0

## Overview

Full-stack Issue Tracker with real-time updates, role-based access, and one-command startup.

**Stack:** Angular 20 | Spring Boot 3.5 (Spring 6) | PostgreSQL 16 | WebSocket (STOMP) | Podman

---

## Features

### Authentication & Authorization
- Email + password signup and login with JWT tokens (24h expiry, BCrypt hashing)
- Protected routes — unauthenticated users redirected to login (frontend guard + backend 403)
- Role-based access control — ADMIN and USER roles enforced on backend (e.g., only ADMIN can delete projects)
- Role-aware UI — admin-only actions (delete project) hidden from regular users

### Projects
- Create, rename, and delete projects
- Project list with pagination
- Project detail showing all issues
- Cascade delete — removing a project cleanly deletes all its issues, comments, and activity logs

### Issues
- Create, edit, and delete issues
- Assign issues to users with priority (LOW / MEDIUM / HIGH / CRITICAL) and status (OPEN / IN_PROGRESS / CLOSED)
- Tag support — assign tags to issues; tags auto-created on first use
- Project selector on issue create (works with or without project context)
- Server-side filtering: status, priority, assignee, tag, and text search on title
- Server-side pagination and sorting (newest, oldest, priority, recently updated)

### Comments
- Add comments to issues
- Comment thread displayed on issue detail
- Real-time comment updates via WebSocket

### Activity Log
- Automatic field-level change tracking on issue updates (title, description, status, priority, assignee)
- Logs issue creation and comment additions
- Viewable on the Activity Log tab in issue detail

### Real-Time Updates
- WebSocket (STOMP over SockJS) broadcasting on:
  - `/topic/projects/{id}/issues` — issue create, update, delete
  - `/topic/issues/{id}` — issue update
  - `/topic/issues/{id}/comments` — new comments
- Connected clients see changes instantly without page refresh

### API
- RESTful endpoints for all resources (auth, projects, issues, comments, activity log, users, tags)
- `GET /api/tags` — list all available tags
- Spring Data Pageable for pagination across all list endpoints
- JPQL filtered query supporting 5 simultaneous filters + text search

### Data Model
- PostgreSQL 16 (relational) — chosen for strong ACID guarantees, natural FK relationships, and robust indexing
- B-tree indexes on: `issues.status`, `issues.priority`, `issues.assignee_id`, `issues.project_id`, `comments.issue_id`, `activity_log.issue_id`
- LIKE-based text search on `issues.title` (adequate for MVP; GIN/tsvector recommended for scale)

### Quality
- 16 tests total (all passing):
  - `AuthServiceTest` — 5 unit tests (signup, login, duplicate email, bad credentials, token generation)
  - `IssueServiceTest` — 5 unit tests (CRUD, filtering)
  - `AuthControllerIntegrationTest` — 5 integration tests (API + H2 database)
  - `IssueTrackerApplicationTests` — 1 context load test
- Bean Validation on all request DTOs with structured error responses
- Global exception handler for consistent error formatting

### Ops
- Single-command startup: `podman compose up --build`
- Three containerized services: PostgreSQL, Spring Boot API, Angular (Nginx)
- Seed data: 3 users, 2 projects, 14 issues, 5 tags with realistic e-commerce themed content
- Seed users: `admin@example.com` (ADMIN), `alice@example.com` (USER), `bob@example.com` (USER) — password: `password`

---

## Known Limitations
- Comment edit/delete not yet implemented
- No user profile page or password change
- JWT stored in localStorage (httpOnly cookie recommended for production)
- No mobile hamburger menu (responsive but not mobile-optimized)

## If I Had 2 More Days
- OAuth integration (Google/GitHub)
- Full-text search with PostgreSQL tsvector + GIN indexes
- Flyway migrations instead of Hibernate ddl-auto
- E2E tests with Playwright
- Email notifications on assignment/status changes
- File attachments on issues
- Dashboard with issue analytics
