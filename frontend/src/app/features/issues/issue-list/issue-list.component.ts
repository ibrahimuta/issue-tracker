import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IssueService, IssueDto, IssueFilters } from '../../../core/services/issue.service';
import { ProjectService, ProjectDto } from '../../../core/services/project.service';
import { UserService } from '../../../core/services/user.service';
import { UserDto } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-issue-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container page-animate">
      <div class="header">
        <h2>Issues</h2>
        <button class="btn-primary" (click)="showCreate = !showCreate">+ New Issue</button>
      </div>

      <!-- Filters -->
      <div class="filter-card">
        <div class="filter-row">
          <div class="filter-group search-group">
            <label>Search</label>
            <input [(ngModel)]="filters.search" placeholder="Search titles..." (input)="onFilterChange()" />
          </div>
          <div class="filter-group">
            <label>Status</label>
            <select [(ngModel)]="filters.status" (change)="onFilterChange()">
              <option value="">All</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Priority</label>
            <select [(ngModel)]="filters.priority" (change)="onFilterChange()">
              <option value="">All</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Assignee</label>
            <select [(ngModel)]="assigneeFilter" (change)="onAssigneeChange()">
              <option value="">All</option>
              @for (user of users; track user.id) {
                <option [value]="user.id">{{ user.displayName }}</option>
              }
            </select>
          </div>
          <div class="filter-group">
            <label>Tag</label>
            <input [(ngModel)]="filters.tag" placeholder="e.g. bug" (input)="onFilterChange()" />
          </div>
          <div class="filter-group">
            <label>Sort</label>
            <select [(ngModel)]="filters.sort" (change)="onFilterChange()">
              <option value="createdAt,desc">Newest</option>
              <option value="createdAt,asc">Oldest</option>
              <option value="priority,desc">Priority (High-Low)</option>
              <option value="updatedAt,desc">Recently Updated</option>
            </select>
          </div>
        </div>
      </div>

      @if (showCreate) {
        <div class="create-form">
          <input [(ngModel)]="newIssue.title" placeholder="Issue title" />
          <textarea [(ngModel)]="newIssue.description" placeholder="Description"></textarea>
          @if (!newIssue.projectId) {
            <select [(ngModel)]="newIssue.projectId">
              <option [ngValue]="0" disabled>Select a project</option>
              @for (p of projects; track p.id) {
                <option [ngValue]="p.id">{{ p.name }}</option>
              }
            </select>
          }
          <select [(ngModel)]="newIssue.priority">
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
          <div class="form-actions">
            <button class="btn-primary" (click)="createIssue()">Create</button>
            <button class="btn-secondary" (click)="showCreate = false">Cancel</button>
          </div>
        </div>
      }

      <!-- Loading skeleton -->
      @if (loading) {
        <div class="issue-list">
          @for (i of [1,2,3,4,5]; track i) {
            <div class="issue-row skeleton-row">
              <span class="skeleton" style="width:70px;height:22px"></span>
              <div class="issue-info">
                <span class="skeleton" style="width:60%;height:16px"></span>
                <span class="skeleton" style="width:30%;height:12px;margin-top:4px"></span>
              </div>
              <span class="skeleton" style="width:55px;height:20px"></span>
            </div>
          }
        </div>
      }

      @if (!loading) {
        <div class="issue-list">
          @for (issue of issues; track issue.id) {
            <a [routerLink]="['/issues', issue.id]" class="issue-row">
              <span class="status-badge" [class]="issue.status.toLowerCase()">{{ issue.status.replace('_', ' ') }}</span>
              <div class="issue-info">
                <span class="title">{{ issue.title }}</span>
                <span class="project-name">{{ issue.projectName }}</span>
              </div>
              <span class="priority-pill" [class]="'priority-' + issue.priority.toLowerCase()">{{ issue.priority }}</span>
              @if (issue.assignee) {
                <span class="assignee">{{ issue.assignee.displayName }}</span>
              }
              @for (tag of issue.tags; track tag) {
                <span class="tag">{{ tag }}</span>
              }
            </a>
          }
          @if (issues.length === 0) {
            <div class="empty-state">
              <div class="empty-icon">&#128270;</div>
              <h3>No issues found</h3>
              <p>Try adjusting your filters or create a new issue.</p>
            </div>
          }
        </div>
      }

      @if (totalPages > 1) {
        <div class="pagination">
          <button [disabled]="currentPage === 0" (click)="loadPage(currentPage - 1)">Previous</button>
          <span>Page {{ currentPage + 1 }} of {{ totalPages }}</span>
          <button [disabled]="currentPage >= totalPages - 1" (click)="loadPage(currentPage + 1)">Next</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .container { max-width: 960px; margin: 0 auto; padding: 1.5rem; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .header h2 { margin: 0; }

    /* Filter card */
    .filter-card {
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md);
      padding: 1rem 1.25rem; margin-bottom: 1.25rem; box-shadow: var(--shadow-sm);
    }
    .filter-row { display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: flex-end; }
    .filter-group { display: flex; flex-direction: column; gap: 0.25rem; }
    .filter-group label { font-size: 0.75rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .filter-group input, .filter-group select {
      padding: 0.45rem 0.6rem; border: 1px solid var(--border); border-radius: var(--radius-sm);
      font-size: 0.85rem; background: var(--surface); transition: border-color 0.2s;
    }
    .filter-group input:focus, .filter-group select:focus { outline: none; border-color: var(--primary); }
    .search-group { flex: 1; min-width: 160px; }
    .search-group input { width: 100%; }

    /* Create form */
    .create-form { padding: 1rem; border: 1px solid var(--border); border-radius: var(--radius-md); margin-bottom: 1rem; display: flex; flex-direction: column; gap: 0.5rem; background: var(--surface); }
    .create-form input, .create-form textarea, .create-form select { padding: 0.5rem; border: 1px solid var(--border); border-radius: var(--radius-sm); }
    .create-form textarea { min-height: 80px; resize: vertical; }
    .form-actions { display: flex; gap: 0.5rem; }

    /* Issue list */
    .issue-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .issue-row {
      display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem;
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md);
      text-decoration: none; color: inherit; transition: box-shadow 0.2s, transform 0.15s;
    }
    .issue-row:hover { box-shadow: var(--shadow-md); transform: translateY(-1px); }
    .skeleton-row { pointer-events: none; }
    .issue-info { flex: 1; display: flex; flex-direction: column; }
    .title { font-weight: 500; }
    .project-name { font-size: 0.8rem; color: var(--text-faint); }

    /* Status badges */
    .status-badge { padding: 0.2rem 0.6rem; border-radius: 20px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; white-space: nowrap; }
    .open { background: var(--status-open-bg); color: var(--status-open); }
    .in_progress { background: var(--status-progress-bg); color: var(--status-progress); }
    .closed { background: var(--status-closed-bg); color: var(--status-closed); }

    /* Priority pills */
    .priority-pill {
      padding: 0.15rem 0.5rem; border-radius: 20px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; white-space: nowrap;
    }
    .priority-low { background: var(--priority-low-bg); color: var(--priority-low); }
    .priority-medium { background: var(--priority-medium-bg); color: var(--priority-medium); }
    .priority-high { background: var(--priority-high-bg); color: var(--priority-high); }
    .priority-critical { background: var(--priority-critical-bg); color: var(--priority-critical); font-weight: 700; }

    .assignee { color: var(--text-muted); font-size: 0.85rem; white-space: nowrap; }
    .tag { background: #e8eaf6; color: #3f51b5; padding: 0.1rem 0.4rem; border-radius: 20px; font-size: 0.7rem; font-weight: 500; }
    .empty-state {
      text-align: center; padding: 3rem 2rem;
      background: var(--surface); border: 2px dashed var(--border); border-radius: var(--radius-lg);
    }
    .empty-icon { font-size: 3rem; margin-bottom: 0.5rem; }
    .empty-state h3 { margin: 0 0 0.25rem; color: var(--text); }
    .empty-state p { margin: 0; color: var(--text-muted); font-size: 0.9rem; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1.5rem; }
    .btn-primary { padding: 0.5rem 1rem; background: var(--primary); color: #fff; border: none; border-radius: var(--radius-md); cursor: pointer; font-weight: 500; }
    .btn-primary:hover { background: var(--primary-dark); }
    .btn-secondary { padding: 0.5rem 1rem; background: var(--surface-hover); color: var(--text); border: 1px solid var(--border); border-radius: var(--radius-sm); cursor: pointer; }
    button:disabled { opacity: 0.5; }
  `]
})
export class IssueListComponent implements OnInit {
  issues: IssueDto[] = [];
  users: UserDto[] = [];
  projects: ProjectDto[] = [];
  loading = false;
  showCreate = false;
  currentPage = 0;
  totalPages = 0;
  assigneeFilter = '';

  filters: IssueFilters = {
    status: '',
    priority: '',
    sort: 'createdAt,desc'
  };

  newIssue = {
    title: '',
    description: '',
    priority: 'MEDIUM',
    projectId: 0
  };

  private searchTimeout: any;

  constructor(
    private issueService: IssueService,
    private projectService: ProjectService,
    private userService: UserService,
    private route: ActivatedRoute,
    private toast: ToastService
  ) {}

  ngOnInit() {
    const projectId = this.route.snapshot.queryParamMap.get('projectId');
    if (projectId) {
      this.filters.projectId = Number(projectId);
      this.newIssue.projectId = Number(projectId);
    }
    this.userService.findAll().subscribe(users => this.users = users);
    this.projectService.findAll(0, 100).subscribe(res => this.projects = res.content);
    this.loadPage(0);
  }

  onFilterChange() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.loadPage(0), 300);
  }

  onAssigneeChange() {
    this.filters.assigneeId = this.assigneeFilter ? Number(this.assigneeFilter) : undefined;
    this.loadPage(0);
  }

  loadPage(page: number) {
    this.loading = true;
    this.issueService.findAll({ ...this.filters, page }).subscribe({
      next: (res) => {
        this.issues = res.content;
        this.currentPage = res.number;
        this.totalPages = res.totalPages;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  createIssue() {
    if (!this.newIssue.title.trim() || !this.newIssue.projectId) return;
    this.issueService.create(this.newIssue).subscribe({
      next: () => {
        this.newIssue = { title: '', description: '', priority: 'MEDIUM', projectId: this.newIssue.projectId };
        this.showCreate = false;
        this.toast.success('Issue created');
        this.loadPage(this.currentPage);
      }
    });
  }
}
