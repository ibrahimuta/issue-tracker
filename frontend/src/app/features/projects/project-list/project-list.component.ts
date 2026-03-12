import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProjectService, ProjectDto } from '../../../core/services/project.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container page-animate">
      <div class="header">
        <h2>Projects</h2>
        <button class="btn-primary" (click)="showCreate = !showCreate">+ New Project</button>
      </div>

      @if (showCreate) {
        <div class="create-form">
          <input [(ngModel)]="newProjectName" placeholder="Project name" (keyup.enter)="createProject()" />
          <button class="btn-primary" (click)="createProject()">Create</button>
          <button class="btn-secondary" (click)="showCreate = false">Cancel</button>
        </div>
      }

      <!-- Loading skeleton -->
      @if (loading) {
        <div class="project-grid">
          @for (i of [1,2,3]; track i) {
            <div class="project-card skeleton-card">
              <div class="skeleton" style="width:60%;height:20px;margin-bottom:12px"></div>
              <div class="skeleton" style="width:40%;height:14px;margin-bottom:8px"></div>
              <div class="skeleton" style="width:50%;height:12px"></div>
            </div>
          }
        </div>
      }

      @if (!loading) {
        <div class="project-grid">
          @for (project of projects; track project.id) {
            <div class="project-card">
              <a [routerLink]="['/projects', project.id]" class="card-link">
                <h3>{{ project.name }}</h3>
                <p class="owner">Owner: {{ project.owner.displayName }}</p>
                <p class="date">{{ project.createdAt | date:'mediumDate' }}</p>
              </a>
              @if (auth.user()?.role === 'ADMIN') {
                <button class="btn-delete" (click)="deleteProject(project, $event)" title="Delete project">&#10005;</button>
              }
            </div>
          }
          @if (projects.length === 0) {
            <div class="empty-state">
              <div class="empty-icon">&#128193;</div>
              <h3>No projects yet</h3>
              <p>Create your first project to start tracking issues.</p>
              <button class="btn-primary" (click)="showCreate = true">+ Create Project</button>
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
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .header h2 { margin: 0; }
    .create-form { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; }
    .create-form input { flex: 1; padding: 0.5rem; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--input-bg); color: var(--text); }

    .project-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
    .project-card {
      position: relative; padding: 1.5rem;
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm); transition: box-shadow 0.2s, transform 0.2s;
    }
    .project-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
    .skeleton-card { pointer-events: none; min-height: 100px; }
    .card-link { display: block; text-decoration: none; color: inherit; }
    .project-card h3 { margin: 0 0 0.5rem; color: var(--primary); font-size: 1.1rem; }
    .btn-delete {
      position: absolute; top: 0.75rem; right: 0.75rem;
      width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;
      background: transparent; color: var(--text-faint); border: 1px solid transparent; border-radius: 50%; cursor: pointer;
      font-size: 0.8rem; transition: all 0.2s; opacity: 0;
    }
    .project-card:hover .btn-delete { opacity: 1; }
    .btn-delete:hover { background: var(--danger-bg); color: var(--danger); border-color: var(--danger); }
    .owner { color: var(--text-muted); margin: 0; font-size: 0.9rem; }
    .date { color: var(--text-faint); margin: 0.25rem 0 0; font-size: 0.85rem; }
    .empty-state {
      grid-column: 1 / -1; text-align: center; padding: 3rem 2rem;
      background: var(--surface); border: 2px dashed var(--border); border-radius: var(--radius-lg);
    }
    .empty-icon { font-size: 3rem; margin-bottom: 0.5rem; }
    .empty-state h3 { margin: 0 0 0.25rem; color: var(--text); }
    .empty-state p { margin: 0 0 1rem; color: var(--text-muted); font-size: 0.9rem; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1.5rem; }
    .btn-primary { padding: 0.5rem 1rem; background: var(--primary); color: #fff; border: none; border-radius: var(--radius-md); cursor: pointer; font-weight: 500; }
    .btn-primary:hover { background: var(--primary-dark); }
    .btn-secondary { padding: 0.5rem 1rem; background: var(--surface-hover); color: var(--text); border: 1px solid var(--border); border-radius: var(--radius-sm); cursor: pointer; }
    button:disabled { opacity: 0.5; }
  `]
})
export class ProjectListComponent implements OnInit {
  projects: ProjectDto[] = [];
  showCreate = false;
  newProjectName = '';
  loading = false;
  currentPage = 0;
  totalPages = 0;

  constructor(private projectService: ProjectService, public auth: AuthService, private toast: ToastService) {}

  ngOnInit() {
    this.loadPage(0);
  }

  loadPage(page: number) {
    this.loading = true;
    this.projectService.findAll(page).subscribe({
      next: (res) => {
        this.projects = res.content;
        this.currentPage = res.number;
        this.totalPages = res.totalPages;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  createProject() {
    if (!this.newProjectName.trim()) return;
    this.projectService.create(this.newProjectName.trim()).subscribe({
      next: () => {
        this.newProjectName = '';
        this.showCreate = false;
        this.toast.success('Project created');
        this.loadPage(this.currentPage);
      }
    });
  }

  deleteProject(project: ProjectDto, event: Event) {
    event.stopPropagation();
    if (!confirm(`Delete project "${project.name}"? This will delete all its issues.`)) return;
    this.projectService.delete(project.id).subscribe({
      next: () => {
        this.toast.success('Project deleted');
        this.loadPage(this.currentPage);
      }
    });
  }
}
