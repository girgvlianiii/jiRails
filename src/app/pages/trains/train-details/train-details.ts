
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { TrainDetails as TrainDetailsModel } from '../../../core/services/models/train-models';
import { Coach } from '../../../core/services/models/coach-models';
import { Schedule } from '../../../core/services/models/schedule-models';

import { TrainService } from '../../../core/services/train-service';
import { CoachesService } from '../../../core/services/coaches-service';
import { SchedulesService } from '../../../core/services/schedules-service';
@Component({
  selector: 'app-train-details',
  imports: [CommonModule, RouterLink],
  templateUrl: './train-details.html',
  styleUrl: './train-details.scss',
})
export class TrainDetails implements OnInit {
  private trainService = inject(TrainService);
  private schedulesService = inject(SchedulesService);
  private coachesService = inject(CoachesService);

  private route = inject(ActivatedRoute);
  private router = inject(Router);

  train = signal<TrainDetailsModel | null>(null);
  schedules = signal<Schedule[]>([]);
  coaches = signal<Coach[]>([]);

  isLoading = signal<boolean>(true);
  isSchedulesLoading = signal<boolean>(true);
  isCoachesLoading = signal<boolean>(true);

  errorMessage = signal<string | null>(null);
  schedulesError = signal<string | null>(null);
  coachesError = signal<string | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage.set('The train you are looking for does not exist.');
      this.isLoading.set(false);
      this.isSchedulesLoading.set(false);
      this.isCoachesLoading.set(false);
      return;
    }

    this.getTrain(id);
    this.getSchedules(id);
    this.getCoaches(id);
  }

  getTrain(id: number): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.trainService.getTrain(id).subscribe({
      next: (res) => {
        this.train.set(res.data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load train details:', err);

        this.train.set(null);
        this.errorMessage.set('We couldn’t load this train’s details. Please try again.');
        this.isLoading.set(false);
      },
    });
  }

  getSchedules(trainId: number): void {
    this.isSchedulesLoading.set(true);
    this.schedulesError.set(null);

    this.schedulesService.getSchedules(trainId).subscribe({
      next: (res) => {
        this.schedules.set(res.data.items);
        this.isSchedulesLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load schedules:', err);

        this.schedules.set([]);
        this.schedulesError.set('We couldn’t load this train’s schedules.');
        this.isSchedulesLoading.set(false);
      },
    });
  }

  getCoaches(trainId: number): void {
    this.isCoachesLoading.set(true);
    this.coachesError.set(null);

    this.coachesService.getCoachesByTrainId(trainId).subscribe({
      next: (res) => {
        this.coaches.set(res.data.items);
        this.isCoachesLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load coaches:', err);

        this.coaches.set([]);
        this.coachesError.set('We couldn’t load this train’s coaches.');
        this.isCoachesLoading.set(false);
      },
    });
  }

  retry(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isInteger(id) && id > 0) {
      this.getTrain(id);
    }
  }

  retrySchedules(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isInteger(id) && id > 0) {
      this.getSchedules(id);
    }
  }

  retryCoaches(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isInteger(id) && id > 0) {
      this.getCoaches(id);
    }
  }

  goBack(): void {
    this.router.navigate(['/trains']);
  }
}
