import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { ProfileService } from '../../core/services/profile-service';
import {
  EditProfileRequest,
  UserProfileResponse,
  UserResponse,
} from '../../core/services/models/profile-models';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private profileService = inject(ProfileService);
  private fb = inject(NonNullableFormBuilder);

  // State
  profile = signal<UserProfileResponse | null>(null);

  isLoading = signal<boolean>(true);
  isEditing = signal<boolean>(false);
  isSaving = signal<boolean>(false);

  activeTab = signal<'overview' | 'personal' | 'security'>('overview');

  errorMessage = signal<string | null>(null);
  formErrorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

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

  // Change Tab
  setActiveTab(tab: 'overview' | 'personal' | 'security'): void {
    this.activeTab.set(tab);
  }

  ngOnInit(): void {
    this.getProfile();
  }
}
