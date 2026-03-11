import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container">
      <h1>Issue Tracker <span class="version">v1.0.0</span></h1>
      <p class="subtitle">Full-stack issue tracking with real-time updates and role-based access.</p>

      <div class="stack-bar">
        <span>Angular 20</span>
        <span>Spring Boot 3.5</span>
        <span>PostgreSQL 16</span>
        <span>WebSocket</span>
        <span>Podman</span>
      </div>

      <section>
        <h2>Authentication & Authorization</h2>
        <ul>
          <li>Email + password signup and login with JWT tokens (24h expiry)</li>
          <li>Protected routes — unauthenticated users redirected to login</li>
          <li>Role-based access — ADMIN can delete projects; regular users cannot</li>
          <li>Role-aware UI — admin-only actions hidden from regular users</li>
        </ul>
      </section>

      <section>
        <h2>Projects</h2>
        <ul>
          <li>Create, rename, and delete projects</li>
          <li>Paginated project list</li>
          <li>Project detail with issue listing</li>
          <li>Cascade delete — removing a project deletes all its issues, comments, and logs</li>
        </ul>
      </section>

      <section>
        <h2>Issues</h2>
        <ul>
          <li>Create, edit, and delete issues</li>
          <li>Assign to users with priority (LOW / MEDIUM / HIGH / CRITICAL)</li>
          <li>Status tracking (OPEN / IN_PROGRESS / CLOSED)</li>
          <li>Tag support — assign tags; auto-created on first use</li>
          <li>Server-side filtering: status, priority, assignee, tag, text search</li>
          <li>Server-side pagination and sorting</li>
        </ul>
      </section>

      <section>
        <h2>Comments & Activity</h2>
        <ul>
          <li>Comment threads on every issue</li>
          <li>Activity log with field-level change tracking</li>
          <li>Tracks who changed what, from which value to which</li>
        </ul>
      </section>

      <section>
        <h2>Real-Time Updates</h2>
        <ul>
          <li>WebSocket (STOMP) broadcasting on issue and comment changes</li>
          <li>Connected clients see updates instantly — no page refresh needed</li>
        </ul>
      </section>

      <section>
        <h2>Quality & Testing</h2>
        <ul>
          <li>16 tests — unit tests (AuthService, IssueService) + integration tests (API + DB)</li>
          <li>Bean Validation on all inputs with structured error responses</li>
          <li>Global exception handler for consistent error formatting</li>
        </ul>
      </section>

      <section>
        <h2>Seed Data</h2>
        <ul>
          <li><strong>admin&#64;example.com</strong> (ADMIN) — password: <code>password</code></li>
          <li><strong>alice&#64;example.com</strong> (USER) — password: <code>password</code></li>
          <li><strong>bob&#64;example.com</strong> (USER) — password: <code>password</code></li>
          <li>2 projects, 14 issues, 5 tags with e-commerce themed content</li>
        </ul>
      </section>

      <div class="footer">
        <a routerLink="/login">Go to App →</a>
      </div>
    </div>
  `,
  styles: [`
    .container { max-width: 800px; margin: 0 auto; padding: 2rem 1.5rem; }
    h1 { margin: 0 0 0.25rem; font-size: 2rem; }
    .version { font-size: 1rem; font-weight: 400; color: #1976d2; background: #e3f2fd; padding: 0.15rem 0.5rem; border-radius: 4px; vertical-align: middle; }
    .subtitle { color: #666; font-size: 1.1rem; margin: 0 0 1.5rem; }
    .stack-bar { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 2rem; }
    .stack-bar span { background: #f5f5f5; border: 1px solid #e0e0e0; padding: 0.3rem 0.75rem; border-radius: 20px; font-size: 0.85rem; color: #333; }
    section { margin-bottom: 1.75rem; }
    h2 { font-size: 1.15rem; margin: 0 0 0.5rem; color: #333; border-bottom: 1px solid #eee; padding-bottom: 0.3rem; }
    ul { margin: 0; padding-left: 1.25rem; }
    li { margin-bottom: 0.35rem; color: #444; line-height: 1.5; }
    code { background: #f5f5f5; padding: 0.1rem 0.4rem; border-radius: 3px; font-size: 0.9rem; }
    .footer { margin-top: 2rem; padding-top: 1rem; border-top: 1px solid #eee; }
    .footer a { color: #1976d2; text-decoration: none; font-weight: 500; font-size: 1.05rem; }
    .footer a:hover { text-decoration: underline; }
  `]
})
export class AboutComponent {}
