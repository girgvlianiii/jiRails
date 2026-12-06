
import { Component, inject, signal } from '@angular/core';
import {
  NonNullableFormBuilder,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  errorMessage = signal<string | null>(null);
  isSubmitting = signal(false);

  registerForm = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: [
      '',
      [
        Validators.required,
        Validators.pattern(
          /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=\\[\]\/]).{8,}$/
        ),
      ],
    ],
  });

  onSubmit() {
    if (this.registerForm.invalid || this.isSubmitting()) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.isSubmitting.set(true);

    const userData = this.registerForm.getRawValue();

    this.authService.registerUser(userData).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);

        this.router.navigate(['/auth/verify-email'], {
          state: { email: res.data },
        });
      },

      error: (err) => {
        console.error('Registration failed:', err);

        const message =
          err.error?.message ||
          err.error?.title ||
          err.message ||
          'Registration failed. Please try again.';

        this.errorMessage.set(message);
        this.isSubmitting.set(false);
      },
    });
  }
}
