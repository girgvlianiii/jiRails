import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
})
export class ResetPassword {
  private route = inject(ActivatedRoute);
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);

  isSubmitting = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  token = this.route.snapshot.queryParamMap.get('token');

  resetForm = this.fb.group({
    token: [this.token ?? '', Validators.required],
    password: [
      '',
      [
        Validators.required,
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=\\[\]\/]).{8,}$/),
      ],
    ],
  });

  resetPassword(): void {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.successMessage.set(null);
    this.errorMessage.set(null);

    const resetPasswordData = this.resetForm.getRawValue();

    this.authService.resetPassword(resetPasswordData).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(null);
        this.successMessage.set(
          'Your password has been reset successfully. You can now log in with your new password.',
        );
      },
      error: (err) => {
        console.log(err);
        this.isSubmitting.set(false);
        this.successMessage.set(null);
        const message =
          err.error?.message ||
          err.error?.title ||
          'We couldn’t reset your password. Your reset link may have expired. Please request a new one.';

        this.errorMessage.set(message);
      },
    });
  }
}
