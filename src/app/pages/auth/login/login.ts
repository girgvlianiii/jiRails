import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TokenService } from '../../../core/services/token-service';
import { AuthService } from '../../../core/services/auth-service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(NonNullableFormBuilder);
  private tokenService = inject(TokenService);
  private authService = inject(AuthService);
  private router = inject(Router);

  isSubmitting = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  loginUser(): void {
    if (this.loginForm.invalid || this.isSubmitting()) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const loggedData = this.loginForm.getRawValue();

    this.authService.loginUser(loggedData).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(null);
        this.tokenService.setTokens(res.data);
        this.router.navigate(['/profile']);
      },
      error: (err) => {
        console.error('Login failed:', err);

        const message =
          err.error?.message || err.error?.title || 'Invalid email or password. Please try again.';

        this.errorMessage.set(message);
        this.isSubmitting.set(false);
      },
    });
  }
}
