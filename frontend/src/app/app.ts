import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { ToastService } from './core/services/toast.service';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <a routerLink="/" class="brand">
        <span class="brand-icon">IT</span>
        Issue Tracker
      </a>
      <div class="nav-links">
        @if (auth.isLoggedIn()) {
          <a routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Dashboard</a>
          <a routerLink="/projects" routerLinkActive="active">Projects</a>
          <a routerLink="/issues" routerLinkActive="active">Issues</a>
        }
        <a routerLink="/about" routerLinkActive="active">About</a>
        <button class="theme-toggle" (click)="theme.toggle()" [attr.title]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'">
          @if (theme.isDark()) {
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
          } @else {
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          }
        </button>
        @if (auth.isLoggedIn()) {
          <span class="nav-divider"></span>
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
    <main>
      <router-outlet />
    </main>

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
    .navbar {
      display: flex; justify-content: space-between; align-items: center;
      padding: 0 1.5rem; height: 56px;
      background: var(--nav-bg); color: var(--nav-text);
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      position: sticky; top: 0; z-index: 100;
      transition: background-color 0.3s ease;
    }
    .brand {
      color: var(--nav-text); text-decoration: none; font-size: 1.15rem; font-weight: 700;
      display: flex; align-items: center; gap: 0.6rem; letter-spacing: -0.3px;
    }
    .brand-icon {
      width: 30px; height: 30px; border-radius: 8px;
      background: rgba(255,255,255,0.15); backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; font-weight: 800; letter-spacing: -0.5px;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .nav-links { display: flex; align-items: center; gap: 0.25rem; }
    .nav-links a {
      color: var(--nav-text); text-decoration: none; opacity: 0.7;
      padding: 0.35rem 0.65rem; border-radius: var(--radius-sm);
      transition: all 0.2s ease; font-size: 0.9rem; font-weight: 500;
    }
    .nav-links a:hover { opacity: 1; background: rgba(255,255,255,0.1); }
    .nav-links a.active { opacity: 1; background: rgba(255,255,255,0.15); font-weight: 600; }
    .nav-divider { width: 1px; height: 24px; background: rgba(255,255,255,0.2); margin: 0 0.35rem; }
    .theme-toggle {
      background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15);
      color: var(--nav-text); cursor: pointer; padding: 0.35rem;
      border-radius: 50%; width: 34px; height: 34px;
      display: flex; align-items: center; justify-content: center;
      transition: all 0.3s ease; margin: 0 0.25rem;
    }
    .theme-toggle:hover { background: rgba(255,255,255,0.2); transform: rotate(15deg); }
    .user-info { display: flex; align-items: center; gap: 0.4rem; }
    .user-avatar {
      width: 28px; height: 28px; border-radius: 50%; background: rgba(255,255,255,0.2);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.75rem; font-weight: 600;
    }
    .user-name { opacity: 0.85; font-size: 0.85rem; }
    .logout-btn {
      background: rgba(255,255,255,0.1); color: var(--nav-text);
      border: 1px solid rgba(255,255,255,0.2); padding: 0.3rem 0.75rem;
      border-radius: var(--radius-sm); cursor: pointer; transition: all 0.2s;
      font-size: 0.85rem;
    }
    .logout-btn:hover { background: rgba(255,255,255,0.2); }

    main { min-height: calc(100vh - 56px); }

    /* Toast */
    .toast-container { position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 9999; display: flex; flex-direction: column; gap: 0.5rem; }
    .toast {
      padding: 0.75rem 1.25rem; border-radius: var(--radius-md); color: #fff;
      font-size: 0.9rem; font-weight: 500; cursor: pointer; min-width: 250px;
      box-shadow: var(--shadow-lg); display: flex; align-items: center; gap: 0.5rem;
      animation: slideIn 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .toast-icon { font-size: 1rem; }
    .toast-success { background: #2e7d32; }
    .toast-error { background: #d32f2f; }
    .toast-info { background: #1565c0; }
    @keyframes slideIn {
      from { transform: translateX(100%) scale(0.8); opacity: 0; }
      to { transform: translateX(0) scale(1); opacity: 1; }
    }
  `]
})
export class App {
  constructor(
    public auth: AuthService,
    public toastService: ToastService,
    public theme: ThemeService
  ) {}
}
