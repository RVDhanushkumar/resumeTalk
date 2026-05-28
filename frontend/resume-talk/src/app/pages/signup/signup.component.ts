import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="card">
      <h1>Sign up</h1>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>Name (optional)
          <input type="text" formControlName="name" autocomplete="name" />
        </label>
        <label>Email
          <input type="email" formControlName="email" autocomplete="email" />
        </label>
        <label>Password
          <input type="password" formControlName="password" autocomplete="new-password" />
          <span class="hint">Min 8 characters</span>
        </label>
        @if (error()) { <p class="error">{{ error() }}</p> }
        <button type="submit" [disabled]="form.invalid || loading()">
          {{ loading() ? 'Creating account…' : 'Sign up' }}
        </button>
      </form>
      <p class="muted">Have an account? <a routerLink="/login">Log in</a></p>
    </div>
  `,
  styles: [`
    .card { max-width: 400px; margin: 60px auto; background: #fff; padding: 32px; border-radius: 12px; border: 1px solid #e6e6e3; }
    h1 { margin: 0 0 24px; font-size: 24px; font-weight: 600; }
    form { display: flex; flex-direction: column; gap: 16px; }
    label { display: flex; flex-direction: column; font-size: 14px; color: #4a4a47; gap: 6px; }
    input { padding: 10px 12px; border: 1px solid #d6d6d2; border-radius: 8px; font-size: 14px; background: #fafaf8; }
    input:focus { outline: none; border-color: #1d1d1f; background: #fff; }
    button { padding: 11px; background: #1d1d1f; color: #fff; border: none; border-radius: 8px; font-size: 14px; cursor: pointer; font-weight: 500; }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    .error { color: #c0392b; font-size: 13px; margin: 0; }
    .hint { color: #9c9c98; font-size: 12px; }
    .muted { color: #6b6b66; font-size: 14px; text-align: center; margin: 20px 0 0; }
    .muted a { color: #1d1d1f; }
  `],
})
export class SignupComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal('');

  form = this.fb.nonNullable.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    const { email, password, name } = this.form.getRawValue();
    this.auth.signup(email, password, name || undefined).subscribe({
      next: () => this.router.navigate(['/resumes']),
      error: (err) => {
        this.error.set(err.error?.error || 'Signup failed');
        this.loading.set(false);
      },
    });
  }
}