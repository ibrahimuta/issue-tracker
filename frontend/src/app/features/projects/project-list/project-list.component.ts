import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProjectService, ProjectDto } from '../../../core/services/project.service';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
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

      <div class="project-grid">
        @for (project of projects; track project.id) {
          <a [routerLink]="['/projects', project.id]" class="project-card">
            <h3>{{ project.name }}</h3>
            <p class="owner">Owner: {{ project.owner.displayName }}</p>
            <p class="date">{{ project.createdAt | date:'mediumDate' }}</p>
          </a>
        }
        @if (projects.length === 0 && !loading) {
          <p class="empty">No projects yet. Create one to get started.</p>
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
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .create-form { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; }
    .create-form input { flex: 1; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; }
    .project-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
    .project-card { display: block; padding: 1.25rem; border: 1px solid #e0e0e0; border-radius: 8px; text-decoration: none; color: inherit; transition: box-shadow 0.2s; }
    .project-card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.12); }
    .project-card h3 { margin: 0 0 0.5rem; color: #1976d2; }
    .owner { color: #666; margin: 0; font-size: 0.9rem; }
    .date { color: #999; margin: 0.25rem 0 0; font-size: 0.85rem; }
    .empty { color: #999; text-align: center; grid-column: 1 / -1; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1.5rem; }
    .btn-primary { padding: 0.5rem 1rem; background: #1976d2; color: #fff; border: none; border-radius: 4px; cursor: pointer; }
    .btn-secondary { padding: 0.5rem 1rem; background: #eee; border: none; border-radius: 4px; cursor: pointer; }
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

  constructor(private projectService: ProjectService) {}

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
        this.loadPage(this.currentPage);
      }
    });
  }
}
