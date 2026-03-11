import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Hero -->
    <div class="hero">
      <div class="hero-content">
        <div class="logo-mark">IT</div>
        <h1>Issue Tracker</h1>
        <p class="tagline">Full-stack issue tracking with real-time collaboration</p>
        <div class="hero-actions">
          <a routerLink="/login" class="btn-hero">Launch App</a>
          <span class="release-badge">v1.0.0</span>
        </div>
      </div>
    </div>

    <div class="page">
      <!-- Tech Stack Pills -->
      <div class="tech-strip">
        <div class="tech-pill" *ngFor="let tech of techStack">
          <span class="tech-icon">{{ tech.icon }}</span>
          <div>
            <div class="tech-name">{{ tech.name }}</div>
            <div class="tech-detail">{{ tech.detail }}</div>
          </div>
        </div>
      </div>

      <!-- Stats Bar -->
      <div class="stats-bar">
        <div class="stat" *ngFor="let s of stats">
          <div class="stat-value">{{ s.value }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </div>

      <!-- Feature Cards Grid -->
      <h2 class="section-title">Features</h2>
      <div class="feature-grid">
        <div class="feature-card" *ngFor="let f of features">
          <div class="feature-icon">{{ f.icon }}</div>
          <h3>{{ f.title }}</h3>
          <ul>
            <li *ngFor="let item of f.items">{{ item }}</li>
          </ul>
        </div>
      </div>

      <!-- Changelog Timeline -->
      <h2 class="section-title">Changelog</h2>
      <div class="timeline">
        <div class="timeline-entry" *ngFor="let entry of changelog">
          <div class="timeline-marker" [class]="entry.type"></div>
          <div class="timeline-content">
            <div class="timeline-header">
              <span class="timeline-tag" [class]="entry.type">{{ entry.tag }}</span>
              <span class="timeline-date">{{ entry.date }}</span>
            </div>
            <div class="timeline-title">{{ entry.title }}</div>
            <div class="timeline-desc">{{ entry.description }}</div>
          </div>
        </div>
      </div>

      <!-- API Overview -->
      <h2 class="section-title">API Endpoints</h2>
      <div class="api-table-wrap">
        <table class="api-table">
          <thead>
            <tr><th>Method</th><th>Endpoint</th><th>Description</th><th>Auth</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let ep of endpoints">
              <td><span class="method-badge" [class]="ep.method.toLowerCase()">{{ ep.method }}</span></td>
              <td class="mono">{{ ep.path }}</td>
              <td>{{ ep.desc }}</td>
              <td>{{ ep.auth }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Quick Start -->
      <h2 class="section-title">Quick Start</h2>
      <div class="quickstart-card">
        <div class="qs-step" *ngFor="let step of quickStart; let i = index">
          <div class="qs-number">{{ i + 1 }}</div>
          <div class="qs-content">
            <div class="qs-title">{{ step.title }}</div>
            <code class="qs-code">{{ step.cmd }}</code>
          </div>
        </div>
        <div class="qs-credentials">
          <strong>Seed credentials:</strong>
          admin&#64;example.com &middot; alice&#64;example.com &middot; bob&#64;example.com
          <span class="qs-pw">(password: <code>password</code>)</span>
        </div>
      </div>

      <!-- Footer -->
      <div class="page-footer">
        <p>Built with Angular 20, Spring Boot 3.5, and PostgreSQL 16</p>
        <a routerLink="/login" class="footer-cta">Open Issue Tracker &rarr;</a>
      </div>
    </div>
  `,
  styles: [`
    /* Hero */
    .hero {
      background: linear-gradient(135deg, #1565c0 0%, #0d47a1 50%, #1a237e 100%);
      color: #fff;
      padding: 3.5rem 1.5rem 3rem;
      text-align: center;
    }
    .hero-content { max-width: 700px; margin: 0 auto; }
    .logo-mark {
      display: inline-flex; align-items: center; justify-content: center;
      width: 56px; height: 56px; border-radius: 14px;
      background: rgba(255,255,255,0.15); backdrop-filter: blur(8px);
      font-size: 1.5rem; font-weight: 700; letter-spacing: -1px;
      margin-bottom: 1rem; border: 1px solid rgba(255,255,255,0.2);
    }
    .hero h1 { font-size: 2.5rem; margin: 0 0 0.4rem; font-weight: 700; letter-spacing: -0.5px; }
    .tagline { font-size: 1.15rem; opacity: 0.85; margin: 0 0 1.5rem; font-weight: 300; }
    .hero-actions { display: flex; align-items: center; justify-content: center; gap: 1rem; }
    .btn-hero {
      background: #fff; color: #1565c0; padding: 0.65rem 1.75rem;
      border-radius: 8px; text-decoration: none; font-weight: 600;
      font-size: 0.95rem; transition: transform 0.15s, box-shadow 0.15s;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }
    .btn-hero:hover { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,0,0,0.2); }
    .release-badge {
      background: rgba(255,255,255,0.15); padding: 0.4rem 0.9rem;
      border-radius: 20px; font-size: 0.85rem; font-weight: 500;
      border: 1px solid rgba(255,255,255,0.25);
    }

    /* Page */
    .page { max-width: 960px; margin: 0 auto; padding: 0 1.5rem 3rem; }

    /* Tech Strip */
    .tech-strip {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 0.75rem; margin: -1.5rem 0 2rem;
      position: relative; z-index: 1;
    }
    .tech-pill {
      display: flex; align-items: center; gap: 0.6rem;
      background: #fff; padding: 0.75rem 1rem; border-radius: 10px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04);
      border: 1px solid #f0f0f0;
    }
    .tech-icon { font-size: 1.4rem; }
    .tech-name { font-weight: 600; font-size: 0.85rem; color: #333; }
    .tech-detail { font-size: 0.72rem; color: #888; }

    /* Stats */
    .stats-bar {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 1rem; margin-bottom: 2.5rem; text-align: center;
    }
    .stat {
      background: #fff; padding: 1.25rem 0.75rem; border-radius: 10px;
      border: 1px solid #f0f0f0; box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    }
    .stat-value { font-size: 1.75rem; font-weight: 700; color: #1565c0; }
    .stat-label { font-size: 0.78rem; color: #888; margin-top: 0.2rem; text-transform: uppercase; letter-spacing: 0.5px; }

    /* Section Title */
    .section-title {
      font-size: 1.3rem; font-weight: 700; margin: 2.5rem 0 1rem;
      padding-bottom: 0.5rem; border-bottom: 2px solid #e8e8e8; color: #222;
    }

    /* Feature Cards */
    .feature-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
    }
    .feature-card {
      background: #fff; padding: 1.25rem; border-radius: 10px;
      border: 1px solid #f0f0f0; box-shadow: 0 1px 3px rgba(0,0,0,0.04);
      transition: box-shadow 0.2s, transform 0.2s;
    }
    .feature-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); transform: translateY(-2px); }
    .feature-icon { font-size: 1.6rem; margin-bottom: 0.5rem; }
    .feature-card h3 { margin: 0 0 0.6rem; font-size: 1rem; color: #222; }
    .feature-card ul { margin: 0; padding-left: 1.1rem; }
    .feature-card li { font-size: 0.85rem; color: #555; line-height: 1.6; margin-bottom: 0.2rem; }

    /* Timeline */
    .timeline { position: relative; padding-left: 2rem; }
    .timeline::before {
      content: ''; position: absolute; left: 8px; top: 0; bottom: 0;
      width: 2px; background: #e0e0e0;
    }
    .timeline-entry { position: relative; margin-bottom: 1.25rem; }
    .timeline-marker {
      position: absolute; left: -2rem; top: 0.3rem;
      width: 18px; height: 18px; border-radius: 50%;
      border: 3px solid #fff; box-shadow: 0 0 0 2px #e0e0e0;
    }
    .timeline-marker.feature { background: #1565c0; box-shadow: 0 0 0 2px #1565c0; }
    .timeline-marker.fix { background: #2e7d32; box-shadow: 0 0 0 2px #2e7d32; }
    .timeline-marker.infra { background: #e65100; box-shadow: 0 0 0 2px #e65100; }
    .timeline-content {
      background: #fff; padding: 1rem 1.25rem; border-radius: 8px;
      border: 1px solid #f0f0f0; box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    }
    .timeline-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.3rem; }
    .timeline-tag {
      font-size: 0.7rem; font-weight: 600; text-transform: uppercase;
      padding: 0.15rem 0.5rem; border-radius: 4px; letter-spacing: 0.5px;
    }
    .timeline-tag.feature { background: #e3f2fd; color: #1565c0; }
    .timeline-tag.fix { background: #e8f5e9; color: #2e7d32; }
    .timeline-tag.infra { background: #fff3e0; color: #e65100; }
    .timeline-date { font-size: 0.75rem; color: #999; }
    .timeline-title { font-weight: 600; font-size: 0.95rem; color: #222; }
    .timeline-desc { font-size: 0.83rem; color: #666; margin-top: 0.2rem; line-height: 1.5; }

    /* API Table */
    .api-table-wrap { overflow-x: auto; }
    .api-table {
      width: 100%; border-collapse: collapse; font-size: 0.85rem;
      background: #fff; border-radius: 10px; overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.04); border: 1px solid #f0f0f0;
    }
    .api-table th {
      background: #f8f9fa; padding: 0.65rem 1rem; text-align: left;
      font-weight: 600; color: #555; font-size: 0.75rem;
      text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #eee;
    }
    .api-table td { padding: 0.55rem 1rem; border-bottom: 1px solid #f5f5f5; color: #444; }
    .api-table tr:last-child td { border-bottom: none; }
    .api-table tr:hover td { background: #fafbfc; }
    .mono { font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace; font-size: 0.82rem; color: #333; }
    .method-badge {
      display: inline-block; padding: 0.15rem 0.45rem; border-radius: 4px;
      font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.3px;
    }
    .method-badge.get { background: #e3f2fd; color: #1565c0; }
    .method-badge.post { background: #e8f5e9; color: #2e7d32; }
    .method-badge.put { background: #fff3e0; color: #e65100; }
    .method-badge.delete { background: #fce4ec; color: #c62828; }

    /* Quick Start */
    .quickstart-card {
      background: #fff; border-radius: 10px; padding: 1.5rem;
      border: 1px solid #f0f0f0; box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    }
    .qs-step { display: flex; align-items: flex-start; gap: 1rem; margin-bottom: 1rem; }
    .qs-number {
      min-width: 28px; height: 28px; border-radius: 50%;
      background: #1565c0; color: #fff; display: flex; align-items: center;
      justify-content: center; font-size: 0.8rem; font-weight: 700;
    }
    .qs-title { font-weight: 600; font-size: 0.9rem; color: #333; margin-bottom: 0.2rem; }
    .qs-code {
      display: block; background: #1e1e2e; color: #a6e3a1; padding: 0.5rem 0.75rem;
      border-radius: 6px; font-size: 0.82rem; font-family: 'SF Mono', Monaco, monospace;
    }
    .qs-credentials {
      margin-top: 0.5rem; padding-top: 1rem; border-top: 1px solid #f0f0f0;
      font-size: 0.85rem; color: #666;
    }
    .qs-pw { color: #999; }
    .qs-credentials code { background: #f5f5f5; padding: 0.1rem 0.4rem; border-radius: 3px; }

    /* Footer */
    .page-footer {
      margin-top: 3rem; padding: 2rem 0; border-top: 1px solid #eee;
      text-align: center;
    }
    .page-footer p { color: #999; font-size: 0.85rem; margin: 0 0 0.75rem; }
    .footer-cta {
      display: inline-block; background: #1565c0; color: #fff;
      padding: 0.6rem 1.5rem; border-radius: 8px; text-decoration: none;
      font-weight: 600; font-size: 0.9rem;
      transition: background 0.2s;
    }
    .footer-cta:hover { background: #0d47a1; }
  `]
})
export class AboutComponent {
  techStack = [
    { icon: '\u{1F170}\uFE0F', name: 'Angular 20', detail: 'Standalone + Signals' },
    { icon: '\u{1F343}', name: 'Spring Boot 3.5', detail: 'Spring 6, Java 17' },
    { icon: '\u{1F418}', name: 'PostgreSQL 16', detail: 'Relational, indexed' },
    { icon: '\u26A1', name: 'WebSocket', detail: 'STOMP real-time' },
    { icon: '\u{1F433}', name: 'Docker', detail: 'docker-compose' },
  ];

  stats = [
    { value: '16', label: 'Tests' },
    { value: '15', label: 'API Endpoints' },
    { value: '6', label: 'Filters' },
    { value: '3', label: 'WS Topics' },
    { value: '14', label: 'Seed Issues' },
    { value: '3', label: 'User Roles' },
  ];

  features = [
    {
      icon: '\u{1F512}', title: 'Auth & RBAC',
      items: [
        'JWT signup/login with 24h expiry',
        'Protected routes with auth guards',
        'ADMIN/USER role enforcement',
        'Role-aware UI (admin-only actions hidden)',
      ]
    },
    {
      icon: '\u{1F4C1}', title: 'Projects',
      items: [
        'Create, rename, and delete',
        'Kanban board with drag-and-drop',
        'Cascade delete (issues, comments, logs)',
        'Stats strip (open/progress/closed/critical)',
      ]
    },
    {
      icon: '\u{1F4CB}', title: 'Issues',
      items: [
        'Full CRUD with status & priority',
        'Assign to users, tag support',
        'Server-side filtering (6 params)',
        'Pagination & multi-column sort',
      ]
    },
    {
      icon: '\u{1F4AC}', title: 'Comments & Activity',
      items: [
        'Threaded comments per issue',
        'Field-level change tracking',
        'Who changed what, old/new values',
        'Activity log tab on issue detail',
      ]
    },
    {
      icon: '\u26A1', title: 'Real-Time',
      items: [
        'STOMP WebSocket broadcasting',
        'Live issue updates across clients',
        'Live comment notifications',
        'No refresh needed',
      ]
    },
    {
      icon: '\u2705', title: 'Quality',
      items: [
        '16 passing tests (unit + integration)',
        'Bean Validation on all inputs',
        'Global exception handler',
        'H2 test profile',
      ]
    },
  ];

  changelog = [
    {
      type: 'feature', tag: 'Feature', date: 'Mar 11, 2026',
      title: 'Kanban board with drag-and-drop',
      description: 'Drag-and-drop Kanban board on project detail page. Move issues between Open, In Progress, and Closed columns to update status instantly.'
    },
    {
      type: 'feature', tag: 'Feature', date: 'Mar 11, 2026',
      title: 'UI polish & design system',
      description: 'Branded login/signup with split-screen gradient hero, CSS design tokens, priority pills, loading skeletons, filter bar card, project stat strip, activity timeline, and comment avatars.'
    },
    {
      type: 'feature', tag: 'Feature', date: 'Mar 11, 2026',
      title: 'Delete & rename UI, role-based access',
      description: 'Delete/rename for projects and issues, ADMIN-only project deletion, cascade delete, tag API, and project selector on issue create.'
    },
    {
      type: 'feature', tag: 'Feature', date: 'Mar 11, 2026',
      title: 'Public About page',
      description: 'Public /about route with feature overview, changelog timeline, API reference table, and quick start guide.'
    },
    {
      type: 'feature', tag: 'Feature', date: 'Mar 11, 2026',
      title: 'Initial MVP release',
      description: 'Full-stack issue tracker with Angular 20, Spring Boot 3.5, PostgreSQL 16, JWT auth, WebSocket, filters, comments, activity log, and Docker compose.'
    },
  ];

  endpoints = [
    { method: 'POST', path: '/api/auth/signup', desc: 'Register new user', auth: 'Public' },
    { method: 'POST', path: '/api/auth/login', desc: 'Login, returns JWT', auth: 'Public' },
    { method: 'GET', path: '/api/projects', desc: 'List projects (paginated)', auth: 'Token' },
    { method: 'GET', path: '/api/projects/:id', desc: 'Get project by ID', auth: 'Token' },
    { method: 'POST', path: '/api/projects', desc: 'Create project', auth: 'Token' },
    { method: 'PUT', path: '/api/projects/:id', desc: 'Update project', auth: 'Token' },
    { method: 'DELETE', path: '/api/projects/:id', desc: 'Delete project', auth: 'Admin' },
    { method: 'GET', path: '/api/issues', desc: 'List issues (filtered)', auth: 'Token' },
    { method: 'POST', path: '/api/issues', desc: 'Create issue', auth: 'Token' },
    { method: 'PUT', path: '/api/issues/:id', desc: 'Update issue', auth: 'Token' },
    { method: 'DELETE', path: '/api/issues/:id', desc: 'Delete issue', auth: 'Token' },
    { method: 'GET', path: '/api/issues/:id/comments', desc: 'List comments', auth: 'Token' },
    { method: 'POST', path: '/api/issues/:id/comments', desc: 'Add comment', auth: 'Token' },
    { method: 'GET', path: '/api/issues/:id/activity', desc: 'Activity log', auth: 'Token' },
    { method: 'GET', path: '/api/tags', desc: 'List all tags', auth: 'Token' },
  ];

  quickStart = [
    { title: 'Clone and start', cmd: 'docker compose up --build' },
    { title: 'Open the app', cmd: 'http://localhost:4200' },
    { title: 'Login with seed data', cmd: 'admin@example.com / password' },
  ];
}
