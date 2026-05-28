import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <nav class="nav">
      <a routerLink="/resumes" class="brand">ResumeTalk</a>
      <div class="right">
        @if (auth.isLoggedIn()) {
          <span class="email">{{ auth.user()?.email }}</span>
          <button (click)="auth.logout()" class="btn-link">Log out</button>
        } @else {
          <a routerLink="/login" class="btn-link">Log in</a>
          <a routerLink="/signup" class="btn-link">Sign up</a>
        }
      </div>
    </nav>
    <main class="main">
      <router-outlet />
    </main>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; background: #f7f7f5; color: #1d1d1f; font-family: -apple-system, system-ui, sans-serif; }
    .nav { display: flex; justify-content: space-between; align-items: center; padding: 14px 28px; background: #fff; border-bottom: 1px solid #e6e6e3; }
    .brand { font-weight: 600; font-size: 18px; color: #1d1d1f; text-decoration: none; }
    .right { display: flex; align-items: center; gap: 16px; }
    .email { color: #6b6b66; font-size: 14px; }
    .btn-link { background: none; border: none; color: #1d1d1f; cursor: pointer; font-size: 14px; text-decoration: none; padding: 6px 10px; border-radius: 6px; }
    .btn-link:hover { background: #efeeea; }
    .main { max-width: 1000px; margin: 0 auto; padding: 32px 24px; }
  `],
})
export class AppComponent {
  auth = inject(AuthService);
}