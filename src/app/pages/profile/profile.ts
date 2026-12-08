import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { ProfileService } from '../../core/services/profile-service';
import {
  ChangePasswordRequest,
  EditProfileRequest,
  UserProfileResponse,
  UserResponse,
} from '../../core/services/models/profile-models';
import { TokenService } from '../../core/services/token-service';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private profileService = inject(ProfileService);
  private fb = inject(NonNullableFormBuilder);
  private tokenService = inject(TokenService);
  private router = inject(Router);

  // State
  profile = signal<UserProfileResponse | null>(null);

  isLoading = signal<boolean>(true);
  isEditing = signal<boolean>(false);
  isSaving = signal<boolean>(false);

  isChangingPassword = signal<boolean>(false);
  isDeletingAccount = signal<boolean>(false);

  activeTab = signal<'overview' | 'personal' | 'security'>('overview');

  errorMessage = signal<string | null>(null);
  formErrorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  passwordErrorMessage = signal<string | null>(null);
  passwordSuccessMessage = signal<string | null>(null);

  isDeleteModalOpen = signal<boolean>(false);
  deleteErrorMessage = signal<string | null>(null);

  // Profile Form
  profileForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: [''],
    address: [''],
    pictureUrl: [''],
    dateOfBirth: [''],
  });

  // Password Form
  passwordForm = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
  });

  // Get Profile
  getProfile(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.profileService.getUser().subscribe({
      next: (res: UserResponse) => {
        console.log('PROFILE DATA:', res.data);

        this.profile.set(res.data);
        this.populateForm(res.data);

        this.isLoading.set(false);
      },

      error: (err) => {
        console.error('PROFILE ERROR:', err);

        this.errorMessage.set("We couldn't load your profile. Please try again.");

        this.isLoading.set(false);
      },
    });
  }

  // Populate Form
  private populateForm(user: UserProfileResponse): void {
    const details = user.details;

    this.profileForm.patchValue({
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      email: user.email ?? '',
      phoneNumber: details?.phoneNumber ?? '',
      address: details?.address ?? '',
      pictureUrl: details?.pictureUrl ?? '',
      dateOfBirth: details?.dob?.slice(0, 10) ?? '',
    });
  }

  // Start Editing
  startEditing(): void {
    const user = this.profile();

    if (!user) return;

    this.populateForm(user);

    this.formErrorMessage.set(null);
    this.successMessage.set(null);
    this.isEditing.set(true);
  }

  // Cancel Editing
  cancelEditing(): void {
    const user = this.profile();

    if (!user) return;

    this.populateForm(user);

    this.formErrorMessage.set(null);
    this.isEditing.set(false);
  }

  // Update Profile
  updateProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.formErrorMessage.set(null);
    this.successMessage.set(null);

    const data: EditProfileRequest = this.profileForm.getRawValue();

    this.profileService.editUser(data).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.isEditing.set(false);

        this.successMessage.set('Your profile has been updated successfully.');

        this.getProfile();
      },

      error: (err) => {
        console.error('UPDATE PROFILE ERROR:', err);

        this.isSaving.set(false);

        this.formErrorMessage.set("We couldn't update your profile. Please try again.");
      },
    });
  }

  // Change Password
  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const { currentPassword, newPassword, confirmPassword } = this.passwordForm.getRawValue();

    if (newPassword !== confirmPassword) {
      this.passwordErrorMessage.set('Passwords do not match.');
      return;
    }

    const data: ChangePasswordRequest = {
      currentPassword,
      newPassword,
    };

    this.isChangingPassword.set(true);
    this.passwordErrorMessage.set(null);
    this.passwordSuccessMessage.set(null);

    this.profileService.changePassword(data).subscribe({
      next: () => {
        this.isChangingPassword.set(false);
        this.passwordForm.reset();

        this.passwordSuccessMessage.set('Your password has been changed successfully.');
      },

      error: (err) => {
        console.error('CHANGE PASSWORD ERROR:', err);

        this.isChangingPassword.set(false);

        this.passwordErrorMessage.set(
          "We couldn't change your password. Check your current password and try again.",
        );
      },
    });
  }

  // Logout
  logout(): void {
    this.tokenService.clearTokens();
    this.router.navigate(['/auth/login']);
  }

  // Open Delete Modal
  openDeleteModal(): void {
    this.isDeleteModalOpen.set(true);
  }

  // Close Delete Modal
  closeDeleteModal(): void {
    if (this.isDeletingAccount()) return;

    this.isDeleteModalOpen.set(false);
  }

  // Delete Account
  deleteAccount(): void {
    this.isDeletingAccount.set(true);

    this.profileService.deleteUser().subscribe({
      next: () => {
        this.isDeletingAccount.set(false);
        this.isDeleteModalOpen.set(false);

        this.tokenService.clearTokens();
        this.router.navigate(['/auth/login']);
      },

      error: (err) => {
        console.error('DELETE ACCOUNT ERROR:', err);

        this.isDeletingAccount.set(false);
        this.deleteErrorMessage.set("We couldn't delete your account. Please try again.");
      },
    });
  }

  // Change Tab
  setActiveTab(tab: 'overview' | 'personal' | 'security'): void {
    this.activeTab.set(tab);
  }

  ngOnInit(): void {
    this.getProfile();
  }
}
