import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TrainDetails as TrainDetailsModel } from '../../../core/services/models/train-models';
import { TrainService } from '../../../core/services/train-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-train-details',
  imports: [CommonModule],
  templateUrl: './train-details.html',
  styleUrl: './train-details.scss',
})
export class TrainDetails implements OnInit {
  private trainService = inject(TrainService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  train = signal<TrainDetailsModel | null>(null);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage.set('The train you are looking for does not exist.');
      this.isLoading.set(false);
      return;
    }

    this.getTrain(id);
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

  retry(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isInteger(id) && id > 0) {
      this.getTrain(id);
    }
  }

  goBack(): void {
    this.router.navigate(['/trains']);
  }
}
