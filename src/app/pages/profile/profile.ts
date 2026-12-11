import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ProfileService } from '../../core/services/profile-service';
import { BookingsService } from '../../core/services/booking-service';
import {
  ChangePasswordRequest,
  EditProfileRequest,
  UserProfileResponse,
  UserResponse,
} from '../../core/services/models/profile-models';

import {
  MyBooking,
  MyBookingsResponse,
  UpdateBookingRequest,
} from '../../core/services/models/booking-models';

import { TokenService } from '../../core/services/token-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, CommonModule ],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  private profileService = inject(ProfileService);
  private bookingsService = inject(BookingsService);
  private fb = inject(NonNullableFormBuilder);
  private tokenService = inject(TokenService);
  private router = inject(Router);

  // Profile State
  profile = signal<UserProfileResponse | null>(null);

  isLoading = signal<boolean>(true);
  isEditing = signal<boolean>(false);
  isSaving = signal<boolean>(false);

  isChangingPassword = signal<boolean>(false);
  isDeletingAccount = signal<boolean>(false);

  activeTab = signal<'overview' | 'personal' | 'security' | 'bookings'>('overview');

  errorMessage = signal<string | null>(null);
  formErrorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  passwordErrorMessage = signal<string | null>(null);
  passwordSuccessMessage = signal<string | null>(null);

  isDeleteModalOpen = signal<boolean>(false);
  deleteErrorMessage = signal<string | null>(null);

  // Bookings State
  bookings = signal<MyBooking[]>([]);
  selectedBooking = signal<MyBooking | null>(null);

  isBookingsLoading = signal<boolean>(false);
  isBookingLoading = signal<boolean>(false);
  isUpdatingBooking = signal<boolean>(false);
  isDeletingBooking = signal<boolean>(false);

  bookingsError = signal<string | null>(null);
  bookingSuccess = signal<string | null>(null);
  bookingError = signal<string | null>(null);

  bookingFilter = signal<'all' | 'upcoming' | 'past'>('all');

  bookingPage = signal<number>(1);
  bookingPageSize = 8;
  bookingTotalPages = signal<number>(1);
  bookingTotalCount = signal<number>(0);

  filteredBookings = computed(() => {
    const allBookings = this.bookings();
    const filter = this.bookingFilter();
    const now = new Date();

    if (filter === 'all') return allBookings;

    return allBookings.filter((booking) => {
      const departure = new Date(`${booking.travelDate.slice(0, 10)}T${booking.departureTime}`);

      return filter === 'upcoming' ? departure >= now : departure < now;
    });
  });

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

  // Get My Bookings
  getMyBookings(page: number = 1): void {
    this.isBookingsLoading.set(true);
    this.bookingsError.set(null);

    this.bookingsService.getMyBookings(this.bookingPageSize, page).subscribe({
      next: (res: MyBookingsResponse) => {
        this.bookings.set(res.data.items);
        this.bookingPage.set(res.data.currentPage);
        this.bookingTotalPages.set(res.data.totalPages);
        this.bookingTotalCount.set(res.data.totalCount);

        this.isBookingsLoading.set(false);
      },

      error: (err) => {
        console.error('GET BOOKINGS ERROR:', err);
        this.bookingsError.set("We couldn't load your bookings. Please try again.");
        this.isBookingsLoading.set(false);
      },
    });
  }

  // Change Booking Filter
  setBookingFilter(filter: 'all' | 'upcoming' | 'past'): void {
    this.bookingFilter.set(filter);
  }

  // Change Booking Page
  changeBookingPage(page: number): void {
    if (page < 1 || page > this.bookingTotalPages()) return;

    this.getMyBookings(page);
  }

  // Get Booking Details
  getBookingDetails(id: number): void {
    this.isBookingLoading.set(true);
    this.bookingError.set(null);

    this.bookingsService.getBookingById(id).subscribe({
      next: (res) => {
        this.selectedBooking.set(res.data);
        this.isBookingLoading.set(false);
      },

      error: (err) => {
        console.error('GET BOOKING DETAILS ERROR:', err);
        this.bookingError.set("We couldn't load this booking. Please try again.");
        this.isBookingLoading.set(false);
      },
    });
  }

  // Close Booking Details
  closeBookingDetails(): void {
    if (this.isUpdatingBooking() || this.isDeletingBooking()) return;

    this.selectedBooking.set(null);
    this.bookingError.set(null);
    this.bookingSuccess.set(null);
  }

  // Update Booking
  updateBooking(id: number, travelDate: string): void {
    if (!travelDate) {
      this.bookingError.set('Please select a travel date.');
      return;
    }

    const data: UpdateBookingRequest = {
      travelDate: new Date(travelDate).toISOString(),
    };

    this.isUpdatingBooking.set(true);
    this.bookingError.set(null);
    this.bookingSuccess.set(null);

    this.bookingsService.updateBooking(id, data).subscribe({
      next: () => {
        this.isUpdatingBooking.set(false);
        this.bookingSuccess.set('Your booking has been updated successfully.');

        this.getMyBookings(this.bookingPage());
        this.getBookingDetails(id);
      },

      error: (err) => {
        console.error('UPDATE BOOKING ERROR:', err);
        this.isUpdatingBooking.set(false);
        this.bookingError.set("We couldn't update your booking. Please try again.");
      },
    });
  }

  // Delete Booking
  deleteBooking(id: number): void {
    this.isDeletingBooking.set(true);
    this.bookingError.set(null);
    this.bookingSuccess.set(null);

    this.bookingsService.deleteBooking(id).subscribe({
      next: () => {
        this.isDeletingBooking.set(false);
        this.selectedBooking.set(null);
        this.bookingSuccess.set('Your booking has been deleted successfully.');

        const currentPage = this.bookingPage();

        if (this.bookings().length === 1 && currentPage > 1) {
          this.getMyBookings(currentPage - 1);
        } else {
          this.getMyBookings(currentPage);
        }
      },

      error: (err) => {
        console.error('DELETE BOOKING ERROR:', err);
        this.isDeletingBooking.set(false);
        this.bookingError.set("We couldn't delete your booking. Please try again.");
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
    this.deleteErrorMessage.set(null);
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
  setActiveTab(tab: 'overview' | 'personal' | 'security' | 'bookings'): void {
    this.activeTab.set(tab);

    if (tab === 'bookings') {
      this.getMyBookings();
    }
  }

  ngOnInit(): void {
    this.getProfile();
  }
}
