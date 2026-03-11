# Feature Gaps & Enhancement Opportunities

## Gaps (partially or not implemented)

### High Priority — Core functionality missing from UI

- [x] **Delete project from UI** — delete button on project list (admin-only) and project detail
- [x] **Delete issue from UI** — delete button on issue detail with confirmation
- [x] **Project rename from UI** — inline rename on project detail page
- [x] **Issue create without project context** — project selector dropdown when no `?projectId` in URL

### Medium Priority — Incomplete features

- [x] **Role-based access control (backend)** — `DELETE /api/projects/**` restricted to ADMIN role via Spring Security
- [x] **Role-based UI (frontend)** — delete project button only visible to ADMIN users
- [ ] **Comment edit/delete** — only create and read; no update or delete endpoints or UI
- [x] **Tag autocomplete API** — `GET /api/tags` endpoint returns all tag names sorted
- [ ] **Tags on issue create form** — tag input only available in issue detail edit, not in the inline create form
- [x] **Project delete cascade** — JPA cascade on Project→Issues→Comments/ActivityLog; no FK errors

### Low Priority — Polish

- [x] **WebSocket broadcast on issue delete** — broadcasts `{deleted: id}` to project topic
- [ ] **WebSocket broadcast on project delete** — not yet implemented
- [ ] **User profile page** — only display name in navbar; no `/me` page or password change
- [ ] **Mobile-responsive navbar** — no hamburger menu or collapse on small screens

## Enhancement Ideas (beyond MVP)

- [ ] **Drag-and-drop Kanban board** — visual status columns for issues
- [ ] **File attachments on issues** — S3-compatible storage
- [ ] **Email notifications** — on assignment, status change, new comment
- [ ] **OAuth login** — Google/GitHub as alternative to email+password
- [ ] **Full-text search** — PostgreSQL tsvector + GIN index instead of LIKE
- [ ] **Flyway migrations** — replace Hibernate ddl-auto for production-grade schema management
- [ ] **Dashboard / analytics** — issue counts by status/priority, charts
- [ ] **Markdown support in comments** — rich text rendering
- [ ] **@mentions in comments** — notify mentioned users
- [ ] **Due dates on issues** — with calendar view
- [ ] **Bulk operations** — multi-select issues for status change, assignment, delete
- [ ] **Export** — CSV/PDF export of filtered issue lists
- [ ] **Audit trail for projects** — extend activity log beyond issues
- [ ] **Rate limiting** — protect API from abuse
- [ ] **E2E tests** — Playwright/Cypress test suite
