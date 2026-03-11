# Feature Gaps & Enhancement Opportunities

## Gaps (partially or not implemented)

### High Priority — Core functionality missing from UI

- [ ] **Delete project from UI** — `ProjectService.delete()` exists but no button in project list or detail
- [ ] **Delete issue from UI** — `IssueService.delete()` exists but no button in issue detail
- [ ] **Project rename from UI** — `ProjectService.update()` exists but no edit UI
- [ ] **Issue create without project context** — navigating to `/issues` directly and creating an issue fails (no project selector in the create form)

### Medium Priority — Incomplete features

- [ ] **Role-based access control (backend)** — `ADMIN`/`USER` roles stored but not enforced; no `@PreAuthorize` annotations; any user can delete/edit any project
- [ ] **Role-based UI (frontend)** — role field available in auth state but never used to show/hide admin actions
- [ ] **Comment edit/delete** — only create and read; no update or delete endpoints or UI
- [ ] **Tag autocomplete API** — no `GET /api/tags` endpoint; tags only managed inline during issue create/update
- [ ] **Tags on issue create form** — tag input only available in issue detail edit, not in the inline create form
- [ ] **Project delete cascade** — no JPA cascade defined; deleting a project with issues causes FK constraint error

### Low Priority — Polish

- [ ] **WebSocket broadcast on issue delete** — delete works but doesn't notify connected clients
- [ ] **WebSocket broadcast on project delete** — same gap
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
