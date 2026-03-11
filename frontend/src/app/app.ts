import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { ToastService } from './core/services/toast.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <a routerLink="/projects" class="brand">Issue Tracker</a>
      <div class="nav-links">
        <a routerLink="/about" routerLinkActive="active">About</a>
        @if (auth.isLoggedIn()) {
          <a routerLink="/projects" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Projects</a>
          <a routerLink="/issues" routerLinkActive="active">Issues</a>
          <span class="user-info">
            <span class="user-avatar">{{ auth.user()?.displayName?.charAt(0)?.toUpperCase() }}</span>
            <span class="user-name">{{ auth.user()?.displayName }}</span>
          </span>
          <button (click)="auth.logout()" class="logout-btn">Logout</button>
        } @else {
          <a routerLink="/login" routerLinkActive="active">Login</a>
          <a routerLink="/signup" routerLinkActive="active">Sign Up</a>
        }
      </div>
    </nav>
    <router-outlet />

    <!-- Toast container -->
    <div class="toast-container">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast-' + toast.type" (click)="toastService.dismiss(toast.id)">
          <span class="toast-icon">
            @if (toast.type === 'success') { &#10003; }
            @else if (toast.type === 'error') { &#10007; }
            @else { &#8505; }
          </span>
          {{ toast.message }}
        </div>
      }
    </div>
  `,
  styles: [`
    .navbar { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1.5rem; background: var(--primary); color: #fff; }
    .brand { color: #fff; text-decoration: none; font-size: 1.25rem; font-weight: 600; }
    .nav-links { display: flex; align-items: center; gap: 1rem; }
    .nav-links a { color: #fff; text-decoration: none; opacity: 0.75; padding: 0.25rem 0.5rem; border-radius: var(--radius-sm); transition: opacity 0.2s, background 0.2s; }
    .nav-links a:hover { opacity: 1; }
    .nav-links a.active { opacity: 1; background: rgba(255,255,255,0.15); font-weight: 500; }
    .user-info { display: flex; align-items: center; gap: 0.4rem; }
    .user-avatar {
      width: 26px; height: 26px; border-radius: 50%; background: rgba(255,255,255,0.2);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; font-weight: 600;
    }
    .user-name { opacity: 0.85; font-size: 0.9rem; }
    .logout-btn { background: rgba(255,255,255,0.15); color: #fff; border: 1px solid rgba(255,255,255,0.3); padding: 0.3rem 0.75rem; border-radius: var(--radius-sm); cursor: pointer; transition: background 0.2s; }
    .logout-btn:hover { background: rgba(255,255,255,0.25); }

    /* Toast */
    .toast-container { position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 9999; display: flex; flex-direction: column; gap: 0.5rem; }
    .toast {
      padding: 0.75rem 1.25rem; border-radius: var(--radius-md); color: #fff;
      font-size: 0.9rem; font-weight: 500; cursor: pointer; min-width: 250px;
      box-shadow: var(--shadow-lg); display: flex; align-items: center; gap: 0.5rem;
      animation: slideIn 0.3s ease-out;
    }
    .toast-icon { font-size: 1rem; }
    .toast-success { background: #2e7d32; }
    .toast-error { background: #d32f2f; }
    .toast-info { background: #1565c0; }
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `]
})
export class App {
  constructor(public auth: AuthService, public toastService: ToastService) {}
}
