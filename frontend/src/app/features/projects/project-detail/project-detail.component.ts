import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProjectService, ProjectDto } from '../../../core/services/project.service';
import { IssueService, IssueDto } from '../../../core/services/issue.service';
import { WebSocketService } from '../../../core/services/websocket.service';
import { AuthService } from '../../../core/services/auth.service';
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

        <div class="issues-header">
          <h3>Issues</h3>
          <a [routerLink]="['/issues']" [queryParams]="{projectId: project.id}" class="btn-primary">View All Issues</a>
        </div>

        <div class="issue-list">
          @for (issue of issues; track issue.id) {
            <a [routerLink]="['/issues', issue.id]" class="issue-row">
              <span class="status-badge" [class]="issue.status.toLowerCase()">{{ issue.status }}</span>
              <span class="title">{{ issue.title }}</span>
              <span class="priority" [class]="issue.priority.toLowerCase()">{{ issue.priority }}</span>
              @if (issue.assignee) {
                <span class="assignee">{{ issue.assignee.displayName }}</span>
              }
            </a>
          }
          @if (issues.length === 0) {
            <p class="empty">No issues in this project yet.</p>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .container { max-width: 960px; margin: 0 auto; padding: 1.5rem; }
    .back-link { color: #1976d2; text-decoration: none; }
    .project-header { margin-bottom: 1.5rem; }
    .title-row { display: flex; align-items: center; gap: 0.5rem; margin: 0.5rem 0 0.25rem; }
    .title-row h2 { margin: 0; }
    .rename-form { display: flex; gap: 0.5rem; align-items: center; margin: 0.5rem 0 0.25rem; }
    .rename-form input { padding: 0.4rem; border: 1px solid #ccc; border-radius: 4px; font-size: 1.2rem; }
    .btn-sm { padding: 0.25rem 0.5rem; font-size: 0.8rem; }
    .btn-danger { background: #d32f2f; color: #fff; border: none; border-radius: 4px; cursor: pointer; }
    .meta { color: #666; font-size: 0.9rem; }
    .issues-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .issues-header h3 { margin: 0; }
    .issue-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border: 1px solid #e0e0e0; border-radius: 4px; margin-bottom: 0.5rem; text-decoration: none; color: inherit; transition: background 0.15s; }
    .issue-row:hover { background: #f5f5f5; }
    .title { flex: 1; }
    .status-badge { padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
    .open { background: #e3f2fd; color: #1565c0; }
    .in_progress { background: #fff3e0; color: #e65100; }
    .closed { background: #e8f5e9; color: #2e7d32; }
    .priority { font-size: 0.8rem; padding: 0.15rem 0.4rem; border-radius: 3px; }
    .low { color: #666; }
    .medium { color: #f57f17; }
    .high { color: #e65100; }
    .critical { color: #d32f2f; font-weight: 600; }
    .assignee { color: #666; font-size: 0.85rem; }
    .empty { color: #999; text-align: center; }
    .btn-primary { padding: 0.5rem 1rem; background: #1976d2; color: #fff; border: none; border-radius: 4px; text-decoration: none; font-size: 0.9rem; }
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
    public auth: AuthService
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
    });
  }

  deleteProject() {
    if (!this.project) return;
    if (!confirm(`Delete "${this.project.name}"? All issues will be deleted.`)) return;
    this.projectService.delete(this.project.id).subscribe(() => {
      this.router.navigate(['/projects']);
    });
  }

  private loadIssues(projectId: number) {
    this.issueService.findAll({ projectId, size: 100 }).subscribe(res => {
      this.issues = res.content;
    });
  }
}
