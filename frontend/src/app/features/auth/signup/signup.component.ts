import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-hero">
        <div class="hero-content">
          <h1>Issue Tracker</h1>
          <p>Join your team and start tracking issues, managing projects, and collaborating in real-time.</p>
          <div class="hero-features">
            <div class="hero-feature">
              <span class="feature-icon">&#128101;</span>
              <span>Team collaboration & assignment</span>
            </div>
            <div class="hero-feature">
              <span class="feature-icon">&#127991;</span>
              <span>Tags, filtering & search</span>
            </div>
            <div class="hero-feature">
              <span class="feature-icon">&#128172;</span>
              <span>Comments & discussion threads</span>
            </div>
          </div>
        </div>
      </div>
      <div class="auth-form-side">
        <div class="auth-card">
          <h2>Create account</h2>
          <p class="subtitle">Get started for free</p>
          <form (ngSubmit)="onSubmit()" class="auth-form">
            <div class="form-group">
              <label for="displayName">Display Name</label>
              <input id="displayName" type="text" [(ngModel)]="displayName" name="displayName" required placeholder="Your name" />
            </div>
            <div class="form-group">
              <label for="email">Email</label>
              <input id="email" type="email" [(ngModel)]="email" name="email" required placeholder="you@example.com" />
            </div>
            <div class="form-group">
              <label for="password">Password</label>
              <input id="password" [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password" name="password" required minlength="6" placeholder="Min. 6 characters" />
              <button type="button" class="password-toggle" (click)="showPassword = !showPassword">
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>
            @if (error) {
              <div class="error">{{ error }}</div>
            }
            <button type="submit" class="btn-submit" [disabled]="loading">
              @if (loading) {
                <span class="spinner"></span> Creating account...
              } @else {
                Create Account
              }
            </button>
            <p class="switch-link">Already have an account? <a routerLink="/login">Sign in</a></p>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { display: flex; min-height: calc(100vh - 56px); }
    .auth-hero {
      flex: 1; display: flex; align-items: center; justify-content: center;
      background: var(--primary-gradient);
      color: #fff; padding: 3rem;
    }
    .hero-content { max-width: 420px; }
    .hero-content h1 { font-size: 2.5rem; margin: 0 0 1rem; font-weight: 700; }
    .hero-content > p { font-size: 1.15rem; opacity: 0.9; line-height: 1.6; margin-bottom: 2rem; }
    .hero-features { display: flex; flex-direction: column; gap: 0.75rem; }
    .hero-feature { display: flex; align-items: center; gap: 0.75rem; font-size: 0.95rem; opacity: 0.85; }
    .feature-icon { font-size: 1.2rem; }
    .auth-form-side {
      flex: 1; display: flex; align-items: center; justify-content: center;
      background: var(--bg); padding: 3rem;
    }
    .auth-card {
      width: 100%; max-width: 400px; background: var(--surface);
      padding: 2.5rem; border-radius: var(--radius-lg);
      border: 1px solid var(--border);
      box-shadow: var(--shadow-lg);
    }
    .auth-card h2 { margin: 0 0 0.25rem; font-size: 1.5rem; }
    .subtitle { color: var(--text-muted); margin: 0 0 1.5rem; }
    .form-group { margin-bottom: 1.25rem; position: relative; }
    label { display: block; margin-bottom: 0.35rem; font-weight: 500; font-size: 0.9rem; color: var(--text); }
    input {
      width: 100%; padding: 0.65rem 0.75rem; border: 1px solid var(--border);
      border-radius: var(--radius-md); font-size: 0.95rem; transition: border-color 0.2s, box-shadow 0.2s;
      background: var(--input-bg); color: var(--text);
    }
    input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(25,118,210,0.12); }
    .password-toggle {
      position: absolute; right: 0.75rem; top: 2.15rem;
      background: none; border: none; color: var(--primary); cursor: pointer; font-size: 0.8rem; font-weight: 500;
    }
    .error {
      background: var(--danger-bg); color: var(--danger); padding: 0.6rem 0.75rem;
      border-radius: var(--radius-sm); margin-bottom: 1rem; font-size: 0.9rem;
    }
    .btn-submit {
      width: 100%; padding: 0.75rem; background: var(--primary); color: #fff;
      border: none; border-radius: var(--radius-md); cursor: pointer; font-size: 1rem; font-weight: 500;
      transition: background 0.2s, transform 0.1s;
      display: flex; align-items: center; justify-content: center; gap: 0.5rem;
    }
    .btn-submit:hover:not(:disabled) { background: var(--primary-dark); }
    .btn-submit:active:not(:disabled) { transform: scale(0.98); }
    .btn-submit:disabled { opacity: 0.7; cursor: not-allowed; }
    .spinner {
      width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff; border-radius: 50%; display: inline-block;
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .switch-link { text-align: center; margin-top: 1.25rem; color: var(--text-muted); font-size: 0.9rem; }
    .switch-link a { color: var(--primary); text-decoration: none; font-weight: 500; }
    .switch-link a:hover { text-decoration: underline; }
    @media (max-width: 768px) {
      .auth-page { flex-direction: column; }
      .auth-hero { padding: 2rem; min-height: auto; }
      .hero-content h1 { font-size: 1.75rem; }
    }
  `]
})
export class SignupComponent {
  displayName = '';
  email = '';
  password = '';
  error = '';
  loading = false;
  showPassword = false;

  constructor(private authService: AuthService, private router: Router, private toast: ToastService) {}

  onSubmit() {
    this.loading = true;
    this.error = '';
    this.authService.signup(this.email, this.password, this.displayName).subscribe({
      next: () => {
        this.toast.success('Account created!');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error = err.error?.error || 'Signup failed';
        this.loading = false;
      }
    });
  }
}
