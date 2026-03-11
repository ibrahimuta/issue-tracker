import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <nav class="navbar">
      <a routerLink="/projects" class="brand">Issue Tracker</a>
      <div class="nav-links">
        <a routerLink="/about">About</a>
        @if (auth.isLoggedIn()) {
          <a routerLink="/projects">Projects</a>
          <a routerLink="/issues">Issues</a>
          <span class="user-name">{{ auth.user()?.displayName }}</span>
          <button (click)="auth.logout()" class="logout-btn">Logout</button>
        } @else {
          <a routerLink="/login">Login</a>
          <a routerLink="/signup">Sign Up</a>
        }
      </div>
    </nav>
    <router-outlet />
  `,
  styles: [`
    .navbar { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1.5rem; background: #1976d2; color: #fff; }
    .brand { color: #fff; text-decoration: none; font-size: 1.25rem; font-weight: 600; }
    .nav-links { display: flex; align-items: center; gap: 1rem; }
    .nav-links a { color: #fff; text-decoration: none; opacity: 0.9; }
    .nav-links a:hover { opacity: 1; }
    .user-name { opacity: 0.8; font-size: 0.9rem; }
    .logout-btn { background: rgba(255,255,255,0.15); color: #fff; border: 1px solid rgba(255,255,255,0.3); padding: 0.3rem 0.75rem; border-radius: 4px; cursor: pointer; }
    .logout-btn:hover { background: rgba(255,255,255,0.25); }
  `]
})
export class App {
  constructor(public auth: AuthService) {}
}
