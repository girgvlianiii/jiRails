import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { forkJoin } from 'rxjs';

import { Coach } from '../../../core/services/models/coach-models';
import {
  SeatAvailability,
  SeatAvailabilityParams,
} from '../../../core/services/models/seat-models';
import { ScheduleDetails } from '../../../core/services/models/schedule-models';
import {
  CreateBookingRequest,
  BookingResponse,
} from '../../../core/services/models/booking-models';

import { CoachesService } from '../../../core/services/coaches-service';
import { BookingsService } from '../../../core/services/booking-service';
import { SeatsService } from '../../../core/services/seats-service';
import { SchedulesService } from '../../../core/services/schedules-service';

@Component({
  selector: 'app-booking',
  imports: [RouterLink],
  templateUrl: './booking.html',
  styleUrl: './booking.scss',
})
export class Booking implements OnInit {
  private route = inject(ActivatedRoute);
  private coachesService = inject(CoachesService);
  private schedulesService = inject(SchedulesService);
  private seatsService = inject(SeatsService);
  private bookingsService = inject(BookingsService);
  private router = inject(Router)

  // Route information
  scheduleId = signal<number | null>(null);
  trainId = signal<number | null>(null);

  // Loaded data
  schedule = signal<ScheduleDetails | null>(null);
  coaches = signal<Coach[]>([]);
  availableSeats = signal<SeatAvailability[]>([]);

  // Booking selections
  selectedCoach = signal<Coach | null>(null);
  travelDate = signal<string | null>(null);
  selectedSeats = signal<SeatAvailability[]>([]);

  // Booking steps
  currentStep = signal(1);
  totalSteps = 4;

  // Loading states
  isLoading = signal(false);
  isLoadingSeats = signal(false);
  isSubmitting = signal(false);

  // Error and success states
  errorMessage = signal('');
  successMessage = signal('');
  bookingId = signal<number | null>(null);

  // Computed values
  totalPrice = computed(() => {
    const coach = this.selectedCoach();
    return coach ? coach.price * this.selectedSeats().length : 0;
  });

  selectedSeatCount = computed(() => this.selectedSeats().length);

  ngOnInit(): void {
    const scheduleId = Number(this.route.snapshot.queryParamMap.get('scheduleId'));

    const trainId = Number(this.route.snapshot.queryParamMap.get('trainId'));

    if (!scheduleId || !trainId) {
      this.errorMessage.set('Invalid booking link. Please select a journey again.');
      return;
    }

    this.scheduleId.set(scheduleId);
    this.trainId.set(trainId);

    this.loadBookingData(scheduleId, trainId);
  }

  // Load schedule and coaches
  private loadBookingData(scheduleId: number, trainId: number): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    forkJoin({
      schedule: this.schedulesService.getSchedulesById(scheduleId),
      coaches: this.coachesService.getCoachesByTrainId(trainId, 100, 1),
    }).subscribe({
      next: ({ schedule, coaches }) => {
        this.schedule.set(schedule.data);
        this.coaches.set(coaches.data.items);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Could not load booking information. Please try again.');
        this.isLoading.set(false);
      },
    });
  }

  // Select a coach
  selectCoach(coach: Coach): void {
    this.selectedCoach.set(coach);
    this.selectedSeats.set([]);
    this.availableSeats.set([]);
    this.errorMessage.set('');
  }

  // Select travel date
  selectTravelDate(date: string): void {
    this.travelDate.set(date);
    this.selectedSeats.set([]);
    this.availableSeats.set([]);
    this.errorMessage.set('');
  }

  // Move to the next step
  nextStep(): void {
    this.errorMessage.set('');

    switch (this.currentStep()) {
      case 1:
        if (!this.selectedCoach()) {
          this.errorMessage.set('Please select a coach.');
          return;
        }

        this.currentStep.set(2);
        break;

      case 2:
        if (!this.travelDate()) {
          this.errorMessage.set('Please select a travel date.');
          return;
        }

        this.loadSeatAvailability();
        break;

      case 3:
        if (this.selectedSeats().length === 0) {
          this.errorMessage.set('Please select at least one seat.');
          return;
        }

        this.currentStep.set(4);
        break;
    }
  }

  // Move to the previous step
  previousStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update((step) => step - 1);
      this.errorMessage.set('');
    }
  }

  // Load available seats for selected coach, schedule and date
  private loadSeatAvailability(): void {
    const scheduleId = this.scheduleId();
    const coach = this.selectedCoach();
    const travelDate = this.travelDate();

    if (!scheduleId || !coach || !travelDate) {
      return;
    }

    this.isLoadingSeats.set(true);

    const params: SeatAvailabilityParams = {
      scheduleId,
      coachId: coach.id,
      travelDate: `${travelDate}T00:00:00.000Z`,
    };

    this.seatsService.getSeatAvailability(params).subscribe({
      next: (response) => {
        this.availableSeats.set(response.data);
        this.selectedSeats.set([]);
        this.isLoadingSeats.set(false);
        this.currentStep.set(3);
      },
      error: () => {
        this.errorMessage.set('Could not load seat availability. Please try again.');
        this.isLoadingSeats.set(false);
      },
    });
  }

  // Select or deselect a seat
  toggleSeat(seat: SeatAvailability): void {
    if (!seat.isAvailable) {
      return;
    }

    this.selectedSeats.update((seats) => {
      const alreadySelected = seats.some((selectedSeat) => selectedSeat.id === seat.id);

      if (alreadySelected) {
        return seats.filter((selectedSeat) => selectedSeat.id !== seat.id);
      }

      return [...seats, seat];
    });

    this.errorMessage.set('');
  }

  // Check whether a seat is selected
  isSeatSelected(seatId: number): boolean {
    return this.selectedSeats().some((seat) => seat.id === seatId);
  }

  // Submit booking
  submitBooking(): void {
    const scheduleId = this.scheduleId();
    const travelDate = this.travelDate();

    if (!scheduleId || !travelDate || this.selectedSeats().length === 0) {
      this.errorMessage.set('Your booking information is incomplete.');
      return;
    }

    const booking: CreateBookingRequest = {
      scheduleId,
      seatId: this.selectedSeats().map((seat) => seat.id),
      travelDate: `${travelDate}T00:00:00.000Z`,
    };

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.bookingsService.createBooking(booking).subscribe({
      next: (response) => {
        this.bookingId.set(response.data);
        this.successMessage.set('Your booking was created successfully!');
        this.isSubmitting.set(false);
        this.router.navigate(['/profile'])
      },
      error: () => {
        this.errorMessage.set('Booking failed. Please check seat availability and try again.');
        this.isSubmitting.set(false);
      },
    });
  }
}
