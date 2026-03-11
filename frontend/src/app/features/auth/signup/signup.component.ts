import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <h2>Sign Up</h2>
      <form (ngSubmit)="onSubmit()" class="auth-form">
        <div class="form-group">
          <label for="displayName">Display Name</label>
          <input id="displayName" type="text" [(ngModel)]="displayName" name="displayName" required />
        </div>
        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" type="email" [(ngModel)]="email" name="email" required />
        </div>
        <div class="form-group">
          <label for="password">Password</label>
          <input id="password" type="password" [(ngModel)]="password" name="password" required minlength="6" />
        </div>
        @if (error) {
          <div class="error">{{ error }}</div>
        }
        <button type="submit" [disabled]="loading">{{ loading ? 'Creating account...' : 'Sign Up' }}</button>
        <p>Already have an account? <a routerLink="/login">Login</a></p>
      </form>
    </div>
  `,
  styles: [`
    .auth-container { max-width: 400px; margin: 80px auto; padding: 2rem; border: 1px solid #ddd; border-radius: 8px; }
    h2 { margin: 0 0 1.5rem; text-align: center; }
    .form-group { margin-bottom: 1rem; }
    label { display: block; margin-bottom: 0.25rem; font-weight: 500; }
    input { width: 100%; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
    button { width: 100%; padding: 0.75rem; background: #1976d2; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-size: 1rem; }
    button:disabled { opacity: 0.6; }
    .error { color: #d32f2f; margin-bottom: 1rem; }
    p { text-align: center; margin-top: 1rem; }
    a { color: #1976d2; }
  `]
})
export class SignupComponent {
  displayName = '';
  email = '';
  password = '';
  error = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    this.loading = true;
    this.error = '';
    this.authService.signup(this.email, this.password, this.displayName).subscribe({
      next: () => {
        this.router.navigate(['/projects']);
      },
      error: (err) => {
        this.error = err.error?.error || 'Signup failed';
        this.loading = false;
      }
    });
  }
}
