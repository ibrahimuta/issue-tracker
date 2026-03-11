import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IssueService, IssueDto, IssueFilters } from '../../../core/services/issue.service';
import { ProjectService, ProjectDto } from '../../../core/services/project.service';
import { UserService } from '../../../core/services/user.service';
import { UserDto } from '../../../core/services/auth.service';

@Component({
  selector: 'app-issue-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      <div class="header">
        <h2>Issues</h2>
        <button class="btn-primary" (click)="showCreate = !showCreate">+ New Issue</button>
      </div>

      <!-- Filters -->
      <div class="filters">
        <input [(ngModel)]="filters.search" placeholder="Search titles..." (input)="onFilterChange()" />
        <select [(ngModel)]="filters.status" (change)="onFilterChange()">
          <option value="">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="CLOSED">Closed</option>
        </select>
        <select [(ngModel)]="filters.priority" (change)="onFilterChange()">
          <option value="">All Priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="CRITICAL">Critical</option>
        </select>
        <select [(ngModel)]="assigneeFilter" (change)="onAssigneeChange()">
          <option value="">All Assignees</option>
          @for (user of users; track user.id) {
            <option [value]="user.id">{{ user.displayName }}</option>
          }
        </select>
        <input [(ngModel)]="filters.tag" placeholder="Tag..." (input)="onFilterChange()" />
        <select [(ngModel)]="filters.sort" (change)="onFilterChange()">
          <option value="createdAt,desc">Newest</option>
          <option value="createdAt,asc">Oldest</option>
          <option value="priority,desc">Priority (High→Low)</option>
          <option value="updatedAt,desc">Recently Updated</option>
        </select>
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

      <div class="issue-list">
        @for (issue of issues; track issue.id) {
          <a [routerLink]="['/issues', issue.id]" class="issue-row">
            <span class="status-badge" [class]="issue.status.toLowerCase()">{{ issue.status.replace('_', ' ') }}</span>
            <div class="issue-info">
              <span class="title">{{ issue.title }}</span>
              <span class="project-name">{{ issue.projectName }}</span>
            </div>
            <span class="priority" [class]="issue.priority.toLowerCase()">{{ issue.priority }}</span>
            @if (issue.assignee) {
              <span class="assignee">{{ issue.assignee.displayName }}</span>
            }
            @for (tag of issue.tags; track tag) {
              <span class="tag">{{ tag }}</span>
            }
          </a>
        }
        @if (issues.length === 0 && !loading) {
          <p class="empty">No issues found.</p>
        }
      </div>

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
    .filters { display: flex; gap: 0.5rem; margin-bottom: 1rem; flex-wrap: wrap; }
    .filters input, .filters select { padding: 0.4rem; border: 1px solid #ccc; border-radius: 4px; }
    .filters input { flex: 1; min-width: 150px; }
    .create-form { padding: 1rem; border: 1px solid #e0e0e0; border-radius: 8px; margin-bottom: 1rem; display: flex; flex-direction: column; gap: 0.5rem; }
    .create-form input, .create-form textarea, .create-form select { padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; }
    .create-form textarea { min-height: 80px; resize: vertical; }
    .form-actions { display: flex; gap: 0.5rem; }
    .issue-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .issue-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border: 1px solid #e0e0e0; border-radius: 4px; text-decoration: none; color: inherit; transition: background 0.15s; }
    .issue-row:hover { background: #f5f5f5; }
    .issue-info { flex: 1; display: flex; flex-direction: column; }
    .title { font-weight: 500; }
    .project-name { font-size: 0.8rem; color: #999; }
    .status-badge { padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; white-space: nowrap; }
    .open { background: #e3f2fd; color: #1565c0; }
    .in_progress { background: #fff3e0; color: #e65100; }
    .closed { background: #e8f5e9; color: #2e7d32; }
    .priority { font-size: 0.8rem; padding: 0.15rem 0.4rem; border-radius: 3px; }
    .low { color: #666; }
    .medium { color: #f57f17; }
    .high { color: #e65100; }
    .critical { color: #d32f2f; font-weight: 600; }
    .assignee { color: #666; font-size: 0.85rem; white-space: nowrap; }
    .tag { background: #e8eaf6; color: #3f51b5; padding: 0.1rem 0.4rem; border-radius: 3px; font-size: 0.75rem; }
    .empty { color: #999; text-align: center; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1.5rem; }
    .btn-primary { padding: 0.5rem 1rem; background: #1976d2; color: #fff; border: none; border-radius: 4px; cursor: pointer; }
    .btn-secondary { padding: 0.5rem 1rem; background: #eee; border: none; border-radius: 4px; cursor: pointer; }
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
    private route: ActivatedRoute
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
        this.loadPage(this.currentPage);
      }
    });
  }
}
