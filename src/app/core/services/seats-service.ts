import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  SeatsResponse,
  SeatAvailabilityResponse,
  SeatAvailabilityParams,
} from '../services/models/seat-models';

@Injectable({
  providedIn: 'root',
})
export class SeatsService {
  private http = inject(HttpClient);
  private apiUrl = 'https://trainsapi.stepacademy.ge/api/seats';

  getSeatsByCoach(coachId: number): Observable<SeatsResponse> {
    return this.http.get<SeatsResponse>(`${this.apiUrl}/coach/${coachId}`);
  }

  getSeatAvailability(params: SeatAvailabilityParams): Observable<SeatAvailabilityResponse> {
    const httpParams = new HttpParams()
      .set('scheduleId', params.scheduleId)
      .set('coachId', params.coachId)
      .set('travelDate', params.travelDate);

    return this.http.get<SeatAvailabilityResponse>(`${this.apiUrl}/availability`, {
      params: httpParams,
    });
  }
}
