import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth-service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss',
})
export class ForgotPassword {
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);

  isSubmitting = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  forgotPassForm = this.fb.group({
    email: ['', [Validators.email, Validators.required]],
  });

  forgotPassword(): void {
    if (this.forgotPassForm.invalid) {
      this.forgotPassForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.successMessage.set(null);
    this.errorMessage.set(null);

    const email = this.forgotPassForm.getRawValue().email;

    this.authService.forgotPassword(email).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        this.successMessage.set(null);
        this.errorMessage.set(null);
        this.successMessage.set(
          'If an account exists with this email, you’ll receive a password reset link shortly. Please check your inbox and spam folder.',
        );
      },
      error: (err) => {
        console.error(err);
        const message =
          err.error?.message ||
          err.error?.title ||
          'We couldn’t process your request right now. Please try again later.';

        this.errorMessage.set(message);
        this.isSubmitting.set(false);
      },
    });
  }
}
