import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ProjectService, ProjectDto } from '../../core/services/project.service';
import { IssueService, IssueDto } from '../../core/services/issue.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard page-animate">
      <!-- Welcome Banner -->
      <div class="welcome-banner">
        <div class="welcome-content">
          <div class="welcome-avatar">{{ auth.user()?.displayName?.charAt(0)?.toUpperCase() }}</div>
          <div>
            <h1>Welcome back, {{ getFirstName() }}</h1>
            <p class="welcome-sub">Here's what's happening across your projects</p>
          </div>
        </div>
        <div class="welcome-actions">
          <a routerLink="/projects" class="btn-action btn-primary">View Projects</a>
          <a routerLink="/issues" class="btn-action btn-outline">Browse Issues</a>
        </div>
      </div>

      @if (loading) {
        <!-- Loading Skeletons -->
        <div class="stats-grid">
          @for (i of [1,2,3,4,5,6]; track i) {
            <div class="stat-card">
              <div class="skeleton" style="width: 40px; height: 40px; border-radius: 10px;"></div>
              <div class="skeleton" style="width: 50px; height: 28px; margin-top: 0.5rem;"></div>
              <div class="skeleton" style="width: 80px; height: 14px; margin-top: 0.3rem;"></div>
            </div>
          }
        </div>
      } @else {
        <!-- Stats Grid -->
        <div class="stats-grid">
          <div class="stat-card" [style.--accent]="'#1565c0'" [style.--accent-bg]="'#e3f2fd'">
            <div class="stat-icon" style="background: var(--primary-light); color: var(--primary);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            </div>
            <div class="stat-value">{{ totalProjects }}</div>
            <div class="stat-label">Projects</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: var(--status-open-bg); color: var(--status-open);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </div>
            <div class="stat-value">{{ totalIssues }}</div>
            <div class="stat-label">Total Issues</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: var(--status-open-bg); color: var(--status-open);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            </div>
            <div class="stat-value">{{ openCount }}</div>
            <div class="stat-label">Open</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: var(--status-progress-bg); color: var(--status-progress);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
            </div>
            <div class="stat-value">{{ inProgressCount }}</div>
            <div class="stat-label">In Progress</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: var(--status-closed-bg); color: var(--status-closed);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <div class="stat-value">{{ closedCount }}</div>
            <div class="stat-label">Closed</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: var(--priority-critical-bg); color: var(--priority-critical);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            </div>
            <div class="stat-value">{{ criticalCount }}</div>
            <div class="stat-label">Critical</div>
          </div>
        </div>

        <!-- Donut + Priority Breakdown -->
        <div class="charts-row">
          <div class="chart-card">
            <h3>Status Overview</h3>
            <div class="donut-wrap">
              <svg viewBox="0 0 36 36" class="donut-chart">
                <circle cx="18" cy="18" r="15.915" fill="none" [attr.stroke]="'var(--status-closed)'" stroke-width="3.5"
                  [attr.stroke-dasharray]="closedPct + ' ' + (100 - closedPct)" stroke-dashoffset="25"/>
                <circle cx="18" cy="18" r="15.915" fill="none" [attr.stroke]="'var(--status-progress)'" stroke-width="3.5"
                  [attr.stroke-dasharray]="inProgressPct + ' ' + (100 - inProgressPct)" [attr.stroke-dashoffset]="25 - closedPct"/>
                <circle cx="18" cy="18" r="15.915" fill="none" [attr.stroke]="'var(--status-open)'" stroke-width="3.5"
                  [attr.stroke-dasharray]="openPct + ' ' + (100 - openPct)" [attr.stroke-dashoffset]="25 - closedPct - inProgressPct"/>
              </svg>
              <div class="donut-center">
                <span class="donut-total">{{ totalIssues }}</span>
                <span class="donut-label">issues</span>
              </div>
            </div>
            <div class="donut-legend">
              <span class="legend-item"><span class="legend-dot" style="background: var(--status-open);"></span> Open ({{ openCount }})</span>
              <span class="legend-item"><span class="legend-dot" style="background: var(--status-progress);"></span> In Progress ({{ inProgressCount }})</span>
              <span class="legend-item"><span class="legend-dot" style="background: var(--status-closed);"></span> Closed ({{ closedCount }})</span>
            </div>
          </div>

          <div class="chart-card">
            <h3>Priority Breakdown</h3>
            <div class="bar-chart">
              <div class="bar-row">
                <span class="bar-label">Critical</span>
                <div class="bar-track"><div class="bar-fill critical" [style.width.%]="barPct(criticalCount)"></div></div>
                <span class="bar-count">{{ criticalCount }}</span>
              </div>
              <div class="bar-row">
                <span class="bar-label">High</span>
                <div class="bar-track"><div class="bar-fill high" [style.width.%]="barPct(highCount)"></div></div>
                <span class="bar-count">{{ highCount }}</span>
              </div>
              <div class="bar-row">
                <span class="bar-label">Medium</span>
                <div class="bar-track"><div class="bar-fill medium" [style.width.%]="barPct(mediumCount)"></div></div>
                <span class="bar-count">{{ mediumCount }}</span>
              </div>
              <div class="bar-row">
                <span class="bar-label">Low</span>
                <div class="bar-track"><div class="bar-fill low" [style.width.%]="barPct(lowCount)"></div></div>
                <span class="bar-count">{{ lowCount }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Two Columns: Recent Issues + Projects -->
        <div class="content-row">
          <div class="content-card">
            <div class="card-header">
              <h3>Recent Issues</h3>
              <a routerLink="/issues" class="see-all">View all &rarr;</a>
            </div>
            @if (recentIssues.length === 0) {
              <div class="empty-msg">No issues yet</div>
            } @else {
              <div class="issue-list">
                @for (issue of recentIssues; track issue.id) {
                  <a [routerLink]="['/issues', issue.id]" class="issue-row">
                    <div class="issue-row-left">
                      <span class="status-dot" [class]="'status-' + issue.status.toLowerCase().replace('_', '-')"></span>
                      <span class="issue-title">{{ issue.title }}</span>
                    </div>
                    <div class="issue-row-right">
                      <span class="priority-pill" [class]="'priority-' + issue.priority.toLowerCase()">{{ issue.priority }}</span>
                      <span class="issue-project">{{ issue.projectName }}</span>
                    </div>
                  </a>
                }
              </div>
            }
          </div>

          <div class="content-card">
            <div class="card-header">
              <h3>Projects</h3>
              <a routerLink="/projects" class="see-all">View all &rarr;</a>
            </div>
            @if (projects.length === 0) {
              <div class="empty-msg">No projects yet</div>
            } @else {
              <div class="project-list">
                @for (project of projects; track project.id) {
                  <a [routerLink]="['/projects', project.id]" class="project-row">
                    <div class="project-icon">{{ project.name.charAt(0).toUpperCase() }}</div>
                    <div class="project-info">
                      <span class="project-name">{{ project.name }}</span>
                      <span class="project-owner">by {{ project.owner.displayName }}</span>
                    </div>
                    <span class="project-arrow">&rarr;</span>
                  </a>
                }
              </div>
            }
          </div>
        </div>

        <!-- My Assigned Issues -->
        @if (myIssues.length > 0) {
          <div class="content-card full-width">
            <div class="card-header">
              <h3>Assigned to You</h3>
              <span class="badge">{{ myIssues.length }}</span>
            </div>
            <div class="issue-list">
              @for (issue of myIssues; track issue.id) {
                <a [routerLink]="['/issues', issue.id]" class="issue-row">
                  <div class="issue-row-left">
                    <span class="status-dot" [class]="'status-' + issue.status.toLowerCase().replace('_', '-')"></span>
                    <span class="issue-title">{{ issue.title }}</span>
                  </div>
                  <div class="issue-row-right">
                    <span class="priority-pill" [class]="'priority-' + issue.priority.toLowerCase()">{{ issue.priority }}</span>
                    <span class="issue-project">{{ issue.projectName }}</span>
                  </div>
                </a>
              }
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .dashboard { max-width: 1100px; margin: 0 auto; padding: 1.5rem; }

    /* Welcome Banner */
    .welcome-banner {
      background: var(--primary-gradient); color: #fff;
      border-radius: var(--radius-lg); padding: 2rem 2.5rem;
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 1.5rem; box-shadow: 0 4px 20px rgba(21, 101, 192, 0.25);
      position: relative; overflow: hidden;
    }
    .welcome-banner::before {
      content: ''; position: absolute; top: -50%; right: -20%; width: 400px; height: 400px;
      background: radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%);
      border-radius: 50%;
    }
    .welcome-content { display: flex; align-items: center; gap: 1.25rem; position: relative; }
    .welcome-avatar {
      width: 52px; height: 52px; border-radius: 14px;
      background: rgba(255,255,255,0.2); backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center;
      font-size: 1.4rem; font-weight: 700; border: 1px solid rgba(255,255,255,0.15);
    }
    .welcome-banner h1 { margin: 0; font-size: 1.5rem; font-weight: 700; letter-spacing: -0.3px; }
    .welcome-sub { margin: 0.2rem 0 0; opacity: 0.8; font-size: 0.95rem; }
    .welcome-actions { display: flex; gap: 0.75rem; position: relative; }
    .btn-action {
      padding: 0.6rem 1.25rem; border-radius: var(--radius-md); text-decoration: none;
      font-weight: 600; font-size: 0.9rem; transition: all 0.2s ease;
    }
    .btn-primary { background: #fff; color: #1565c0; }
    .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
    .btn-outline {
      background: rgba(255,255,255,0.1); color: #fff;
      border: 1px solid rgba(255,255,255,0.3);
    }
    .btn-outline:hover { background: rgba(255,255,255,0.2); }

    /* Stats Grid */
    .stats-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(155px, 1fr));
      gap: 1rem; margin-bottom: 1.5rem;
    }
    .stat-card {
      background: var(--surface); border-radius: var(--radius-lg); padding: 1.25rem;
      border: 1px solid var(--border-light); box-shadow: var(--shadow-sm);
      transition: all 0.25s ease;
    }
    .stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
    .stat-icon {
      width: 40px; height: 40px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
    }
    .stat-value { font-size: 1.75rem; font-weight: 700; color: var(--text); margin-top: 0.5rem; }
    .stat-label { font-size: 0.78rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-top: 0.15rem; }

    /* Charts Row */
    .charts-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
    .chart-card {
      background: var(--surface); border-radius: var(--radius-lg); padding: 1.5rem;
      border: 1px solid var(--border-light); box-shadow: var(--shadow-sm);
    }
    .chart-card h3 { margin: 0 0 1.25rem; font-size: 1rem; font-weight: 600; color: var(--text); }

    /* Donut Chart */
    .donut-wrap { position: relative; display: flex; justify-content: center; margin-bottom: 1.25rem; }
    .donut-chart { width: 150px; height: 150px; transform: rotate(-90deg); }
    .donut-chart circle { transition: stroke-dasharray 0.6s ease; }
    .donut-center {
      position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
      text-align: center; display: flex; flex-direction: column;
    }
    .donut-total { font-size: 1.75rem; font-weight: 700; color: var(--text); line-height: 1; }
    .donut-label { font-size: 0.72rem; color: var(--text-faint); text-transform: uppercase; letter-spacing: 0.5px; }
    .donut-legend { display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap; }
    .legend-item { display: flex; align-items: center; gap: 0.35rem; font-size: 0.8rem; color: var(--text-muted); }
    .legend-dot { width: 8px; height: 8px; border-radius: 50%; }

    /* Bar Chart */
    .bar-chart { display: flex; flex-direction: column; gap: 0.85rem; }
    .bar-row { display: flex; align-items: center; gap: 0.75rem; }
    .bar-label { width: 60px; font-size: 0.82rem; color: var(--text-muted); text-align: right; }
    .bar-track { flex: 1; height: 24px; background: var(--border-light); border-radius: 12px; overflow: hidden; }
    .bar-fill {
      height: 100%; border-radius: 12px;
      transition: width 0.8s cubic-bezier(0.22, 1, 0.36, 1);
      min-width: 4px;
    }
    .bar-fill.critical { background: linear-gradient(90deg, var(--priority-critical), #ef5350); }
    .bar-fill.high { background: linear-gradient(90deg, var(--priority-high), #ff8a65); }
    .bar-fill.medium { background: linear-gradient(90deg, var(--priority-medium), #ffc107); }
    .bar-fill.low { background: linear-gradient(90deg, var(--text-faint), var(--text-muted)); }
    .bar-count { width: 24px; font-size: 0.85rem; font-weight: 600; color: var(--text); }

    /* Content Row */
    .content-row { display: grid; grid-template-columns: 1.4fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
    .content-card {
      background: var(--surface); border-radius: var(--radius-lg);
      border: 1px solid var(--border-light); box-shadow: var(--shadow-sm);
      overflow: hidden;
    }
    .content-card.full-width { margin-bottom: 1.5rem; }
    .card-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-light);
    }
    .card-header h3 { margin: 0; font-size: 0.95rem; font-weight: 600; color: var(--text); }
    .see-all { font-size: 0.82rem; color: var(--primary); text-decoration: none; font-weight: 500; }
    .see-all:hover { text-decoration: underline; }
    .badge {
      background: var(--primary-light); color: var(--primary);
      padding: 0.15rem 0.55rem; border-radius: 10px; font-size: 0.78rem; font-weight: 600;
    }
    .empty-msg { padding: 2rem; text-align: center; color: var(--text-faint); font-size: 0.9rem; }

    /* Issue List */
    .issue-list { }
    .issue-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: 0.75rem 1.25rem; text-decoration: none; color: var(--text);
      border-bottom: 1px solid var(--border-light);
      transition: background 0.15s ease;
    }
    .issue-row:last-child { border-bottom: none; }
    .issue-row:hover { background: var(--surface-hover); }
    .issue-row-left { display: flex; align-items: center; gap: 0.6rem; min-width: 0; flex: 1; }
    .issue-row-right { display: flex; align-items: center; gap: 0.75rem; flex-shrink: 0; margin-left: 1rem; }
    .status-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .status-dot.status-open { background: var(--status-open); }
    .status-dot.status-in-progress { background: var(--status-progress); }
    .status-dot.status-closed { background: var(--status-closed); }
    .issue-title { font-size: 0.88rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .priority-pill {
      font-size: 0.68rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px;
      padding: 0.15rem 0.5rem; border-radius: 4px;
    }
    .priority-low { background: var(--priority-low-bg); color: var(--priority-low); }
    .priority-medium { background: var(--priority-medium-bg); color: var(--priority-medium); }
    .priority-high { background: var(--priority-high-bg); color: var(--priority-high); }
    .priority-critical { background: var(--priority-critical-bg); color: var(--priority-critical); }
    .issue-project { font-size: 0.78rem; color: var(--text-faint); white-space: nowrap; }

    /* Project List */
    .project-row {
      display: flex; align-items: center; gap: 0.75rem;
      padding: 0.85rem 1.25rem; text-decoration: none; color: var(--text);
      border-bottom: 1px solid var(--border-light);
      transition: background 0.15s ease;
    }
    .project-row:last-child { border-bottom: none; }
    .project-row:hover { background: var(--surface-hover); }
    .project-icon {
      width: 36px; height: 36px; border-radius: 10px;
      background: var(--primary-light); color: var(--primary);
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 0.9rem; flex-shrink: 0;
    }
    .project-info { flex: 1; min-width: 0; }
    .project-name { display: block; font-weight: 600; font-size: 0.9rem; }
    .project-owner { font-size: 0.78rem; color: var(--text-faint); }
    .project-arrow { color: var(--text-faint); font-size: 0.9rem; opacity: 0; transition: opacity 0.2s; }
    .project-row:hover .project-arrow { opacity: 1; }

    @media (max-width: 768px) {
      .welcome-banner { flex-direction: column; align-items: flex-start; gap: 1rem; padding: 1.5rem; }
      .charts-row, .content-row { grid-template-columns: 1fr; }
      .stats-grid { grid-template-columns: repeat(3, 1fr); }
    }
  `]
})
export class DashboardComponent implements OnInit {
  loading = true;
  projects: ProjectDto[] = [];
  recentIssues: IssueDto[] = [];
  myIssues: IssueDto[] = [];

  totalProjects = 0;
  totalIssues = 0;
  openCount = 0;
  inProgressCount = 0;
  closedCount = 0;
  criticalCount = 0;
  highCount = 0;
  mediumCount = 0;
  lowCount = 0;

  openPct = 0;
  inProgressPct = 0;
  closedPct = 0;

  constructor(
    private projectService: ProjectService,
    private issueService: IssueService,
    public auth: AuthService
  ) {}

  ngOnInit() {
    forkJoin({
      projects: this.projectService.findAll(0, 100),
      allIssues: this.issueService.findAll({ size: 200 }),
      recentIssues: this.issueService.findAll({ sort: 'createdAt,desc', size: 8 }),
    }).subscribe({
      next: ({ projects, allIssues, recentIssues }) => {
        this.projects = projects.content;
        this.totalProjects = projects.totalElements;
        this.recentIssues = recentIssues.content;

        const issues = allIssues.content;
        this.totalIssues = allIssues.totalElements;
        this.openCount = issues.filter(i => i.status === 'OPEN').length;
        this.inProgressCount = issues.filter(i => i.status === 'IN_PROGRESS').length;
        this.closedCount = issues.filter(i => i.status === 'CLOSED').length;
        this.criticalCount = issues.filter(i => i.priority === 'CRITICAL').length;
        this.highCount = issues.filter(i => i.priority === 'HIGH').length;
        this.mediumCount = issues.filter(i => i.priority === 'MEDIUM').length;
        this.lowCount = issues.filter(i => i.priority === 'LOW').length;

        const total = this.totalIssues || 1;
        this.openPct = Math.round((this.openCount / total) * 100);
        this.inProgressPct = Math.round((this.inProgressCount / total) * 100);
        this.closedPct = Math.round((this.closedCount / total) * 100);

        const userId = this.auth.user()?.id;
        if (userId) {
          this.myIssues = issues
            .filter(i => i.assignee?.id === userId && i.status !== 'CLOSED')
            .slice(0, 5);
        }

        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  getFirstName(): string {
    return this.auth.user()?.displayName?.split(' ')[0] ?? '';
  }

  barPct(count: number): number {
    const max = Math.max(this.criticalCount, this.highCount, this.mediumCount, this.lowCount, 1);
    return Math.round((count / max) * 100);
  }
}
