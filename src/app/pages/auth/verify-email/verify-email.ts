import { Component, inject, signal } from '@angular/core';
import { TokenService } from '../../../core/services/token-service';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth-service';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-verify-email',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail {
  private tokenService = inject(TokenService);
  private authService = inject(AuthService);
  private fb = inject(NonNullableFormBuilder);
  private router = inject(Router);

  errorMessage = signal<string | null>(null);
  isSubmitting = signal<boolean>(false);
  successMessage = signal<string | null>(null);
  isResending = signal<boolean>(false);
  verifyForm = this.fb.group({
    email: [history.state.email ?? '', [Validators.required, Validators.email]],
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  verifyUser(): void {
    if (this.verifyForm.invalid || this.isSubmitting()) {
      this.verifyForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const verifiedData = this.verifyForm.getRawValue();

    this.authService.verifyUser(verifiedData).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(null);
        this.tokenService.setTokens(res.data);
        this.router.navigate(['/profile']);
      },
      error: (err) => {
        const message =
          err.error?.message || err.error?.title || 'Email verification failed. Please try again.';

        this.errorMessage.set(message);
        console.error('Verifying User Failed: ', err);
      },
    });
  }

  resendVerification(): void {
    const emailControl = this.verifyForm.controls.email;
    const email = emailControl.getRawValue();

    if (emailControl.invalid || this.isResending()) {
      emailControl.markAsTouched();
      return;
    }

    this.isResending.set(true);
    this.successMessage.set(null);

    this.authService.resendEmail(email).subscribe({
      next: (res) => {
        this.errorMessage.set(null);
        this.isResending.set(false);
        this.successMessage.set(
          'A fresh verification code has been sent to your email. Check your inbox!',
        );
      },
      error: (err) => {
        const message =
          err.error?.message ||
          err.error?.title ||
          'We couldn’t resend your verification code. Please try again in a moment.';

        this.errorMessage.set(message);
        this.isResending.set(false);
      },
    });
  }
}
