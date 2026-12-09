import { Component, inject, OnInit, signal } from '@angular/core';
import { TrainService } from '../../core/services/train-service';
import { Train } from '../../core/services/models/train-models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-trains',
  imports: [],
  templateUrl: './trains.html',
  styleUrl: './trains.scss',
})
export class Trains implements OnInit {
  private trainService = inject(TrainService);
  private router = inject(Router);

  trains = signal<Train[]>([]);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  searchQuery = signal('');
  originFilter = signal('');
  destinationFilter = signal('');

  ngOnInit(): void {
    this.getTrains();
  }

  getTrains(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.trainService.getTrains().subscribe({
      next: (res) => {
        this.trains.set(res.data.items);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.trains.set([]);
        this.errorMessage.set('We couldn’t load the trains. Please try again in a moment.');
        this.isLoading.set(false);
      },
    });
  }

  search(): void {
    const query = this.searchQuery().trim();

    if (!query) {
      this.getTrains();
      return;
    }

    this.originFilter.set('');
    this.destinationFilter.set('');
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.trainService.searchTrains(query).subscribe({
      next: (res) => {
        this.trains.set(res.data.items);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.trains.set([]);
        this.errorMessage.set('We couldn’t find trains matching your search. Please try again.');
        this.isLoading.set(false);
      },
    });
  }

  filter(): void {
    const origin = this.originFilter().trim();
    const destination = this.destinationFilter().trim();

    if (!origin && !destination) {
      this.getTrains();
      return;
    }

    this.searchQuery.set('');
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.trainService.filterTrains(origin || undefined, destination || undefined).subscribe({
      next: (res) => {
        this.trains.set(res.data.items);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.trains.set([]);
        this.errorMessage.set('We couldn’t apply your filters. Please try again.');
        this.isLoading.set(false);
      },
    });
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.originFilter.set('');
    this.destinationFilter.set('');

    this.getTrains();
  }

  viewTrain(id: number): void {
    this.router.navigate(['/trains', id]);
  }
}
