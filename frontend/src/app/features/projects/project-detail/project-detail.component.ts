import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProjectService, ProjectDto } from '../../../core/services/project.service';
import { IssueService, IssueDto } from '../../../core/services/issue.service';
import { WebSocketService } from '../../../core/services/websocket.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container">
      @if (project) {
        <div class="project-header">
          <a routerLink="/projects" class="back-link">← Back to Projects</a>
          @if (!editingName) {
            <div class="title-row">
              <h2>{{ project.name }}</h2>
              <button class="btn-secondary btn-sm" (click)="startRename()">Rename</button>
              @if (auth.user()?.role === 'ADMIN') {
                <button class="btn-danger btn-sm" (click)="deleteProject()">Delete</button>
              }
            </div>
          } @else {
            <div class="rename-form">
              <input [(ngModel)]="editName" (keyup.enter)="saveRename()" />
              <button class="btn-primary btn-sm" (click)="saveRename()">Save</button>
              <button class="btn-secondary btn-sm" (click)="editingName = false">Cancel</button>
            </div>
          }
          <p class="meta">Owner: {{ project.owner.displayName }} | Created: {{ project.createdAt | date:'mediumDate' }}</p>
        </div>

        <!-- Stats strip -->
        <div class="stats-strip">
          <div class="stat">
            <span class="stat-value">{{ issues.length }}</span>
            <span class="stat-label">Total</span>
          </div>
          <div class="stat stat-open">
            <span class="stat-value">{{ countByStatus('OPEN') }}</span>
            <span class="stat-label">Open</span>
          </div>
          <div class="stat stat-progress">
            <span class="stat-value">{{ countByStatus('IN_PROGRESS') }}</span>
            <span class="stat-label">In Progress</span>
          </div>
          <div class="stat stat-closed">
            <span class="stat-value">{{ countByStatus('CLOSED') }}</span>
            <span class="stat-label">Closed</span>
          </div>
          <div class="stat stat-critical">
            <span class="stat-value">{{ countByPriority('CRITICAL') }}</span>
            <span class="stat-label">Critical</span>
          </div>
        </div>

        <div class="issues-header">
          <h3>Issues</h3>
          <a [routerLink]="['/issues']" [queryParams]="{projectId: project.id}" class="btn-primary">View All Issues</a>
        </div>

        <div class="issue-list">
          @for (issue of issues; track issue.id) {
            <a [routerLink]="['/issues', issue.id]" class="issue-row">
              <span class="status-badge" [class]="issue.status.toLowerCase()">{{ issue.status }}</span>
              <span class="title">{{ issue.title }}</span>
              <span class="priority-pill" [class]="'priority-' + issue.priority.toLowerCase()">{{ issue.priority }}</span>
              @if (issue.assignee) {
                <span class="assignee">{{ issue.assignee.displayName }}</span>
              }
            </a>
          }
          @if (issues.length === 0) {
            <div class="empty-state">
              <div class="empty-icon">&#128203;</div>
              <p>No issues in this project yet. Create one from the Issues page.</p>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .container { max-width: 960px; margin: 0 auto; padding: 1.5rem; }
    .back-link { color: var(--primary); text-decoration: none; font-size: 0.9rem; }
    .back-link:hover { text-decoration: underline; }
    .project-header { margin-bottom: 1.5rem; }
    .title-row { display: flex; align-items: center; gap: 0.5rem; margin: 0.5rem 0 0.25rem; }
    .title-row h2 { margin: 0; }
    .rename-form { display: flex; gap: 0.5rem; align-items: center; margin: 0.5rem 0 0.25rem; }
    .rename-form input { padding: 0.4rem; border: 1px solid var(--border); border-radius: var(--radius-sm); font-size: 1.2rem; }
    .btn-sm { padding: 0.25rem 0.5rem; font-size: 0.8rem; }
    .btn-danger { background: var(--danger); color: #fff; border: none; border-radius: var(--radius-sm); cursor: pointer; }
    .meta { color: var(--text-muted); font-size: 0.9rem; }

    /* Stats strip */
    .stats-strip {
      display: flex; gap: 0; margin-bottom: 1.5rem;
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm); overflow: hidden;
    }
    .stat {
      flex: 1; padding: 0.75rem 1rem; text-align: center;
      border-right: 1px solid var(--border); display: flex; flex-direction: column; gap: 0.15rem;
    }
    .stat:last-child { border-right: none; }
    .stat-value { font-size: 1.5rem; font-weight: 700; color: var(--text); }
    .stat-label { font-size: 0.7rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-faint); }
    .stat-open .stat-value { color: var(--status-open); }
    .stat-progress .stat-value { color: var(--status-progress); }
    .stat-closed .stat-value { color: var(--status-closed); }
    .stat-critical .stat-value { color: var(--priority-critical); }

    .issues-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .issues-header h3 { margin: 0; }

    .issue-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .issue-row {
      display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem;
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md);
      text-decoration: none; color: inherit; transition: box-shadow 0.2s, transform 0.15s;
    }
    .issue-row:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); }
    .title { flex: 1; font-weight: 500; }

    .status-badge { padding: 0.2rem 0.6rem; border-radius: 20px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; }
    .open { background: var(--status-open-bg); color: var(--status-open); }
    .in_progress { background: var(--status-progress-bg); color: var(--status-progress); }
    .closed { background: var(--status-closed-bg); color: var(--status-closed); }

    .priority-pill { padding: 0.15rem 0.5rem; border-radius: 20px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; }
    .priority-low { background: var(--priority-low-bg); color: var(--priority-low); }
    .priority-medium { background: var(--priority-medium-bg); color: var(--priority-medium); }
    .priority-high { background: var(--priority-high-bg); color: var(--priority-high); }
    .priority-critical { background: var(--priority-critical-bg); color: var(--priority-critical); font-weight: 700; }

    .assignee { color: var(--text-muted); font-size: 0.85rem; }
    .empty-state {
      text-align: center; padding: 2.5rem 2rem;
      background: var(--surface); border: 2px dashed var(--border); border-radius: var(--radius-lg);
    }
    .empty-icon { font-size: 2.5rem; margin-bottom: 0.5rem; }
    .empty-state p { margin: 0; color: var(--text-muted); font-size: 0.9rem; }
    .btn-primary { padding: 0.5rem 1rem; background: var(--primary); color: #fff; border: none; border-radius: var(--radius-md); text-decoration: none; font-size: 0.9rem; font-weight: 500; }
    .btn-primary:hover { background: var(--primary-dark); }
    .btn-secondary { padding: 0.5rem 1rem; background: #eee; border: none; border-radius: var(--radius-sm); cursor: pointer; }
  `]
})
export class ProjectDetailComponent implements OnInit {
  project: ProjectDto | null = null;
  issues: IssueDto[] = [];
  editingName = false;
  editName = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjectService,
    private issueService: IssueService,
    private wsService: WebSocketService,
    public auth: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.projectService.findById(id).subscribe(p => {
      this.project = p;
      this.loadIssues(id);
      this.wsService.connect();
      this.wsService.watch<IssueDto>(`/topic/projects/${id}/issues`).subscribe(() => {
        this.loadIssues(id);
      });
    });
  }

  countByStatus(status: string): number {
    return this.issues.filter(i => i.status === status).length;
  }

  countByPriority(priority: string): number {
    return this.issues.filter(i => i.priority === priority).length;
  }

  startRename() {
    if (!this.project) return;
    this.editName = this.project.name;
    this.editingName = true;
  }

  saveRename() {
    if (!this.project || !this.editName.trim()) return;
    this.projectService.update(this.project.id, this.editName.trim()).subscribe(p => {
      this.project = p;
      this.editingName = false;
      this.toast.success('Project renamed');
    });
  }

  deleteProject() {
    if (!this.project) return;
    if (!confirm(`Delete "${this.project.name}"? All issues will be deleted.`)) return;
    this.projectService.delete(this.project.id).subscribe(() => {
      this.toast.success('Project deleted');
      this.router.navigate(['/projects']);
    });
  }

  private loadIssues(projectId: number) {
    this.issueService.findAll({ projectId, size: 100 }).subscribe(res => {
      this.issues = res.content;
    });
  }
}
