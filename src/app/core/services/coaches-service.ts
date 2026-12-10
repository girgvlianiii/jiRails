
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment.development';
import { CoachesResponse } from './models/coach-models';

@Injectable({
  providedIn: 'root',
})
export class CoachesService {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/coaches`;

  private readonly headers = {
    accept: '*/*',
  };

  // Get coaches by train ID
  getCoachesByTrainId(
    trainId: number,
    take: number = 5,
    page: number = 1
  ): Observable<CoachesResponse> {
    const params = new HttpParams()
      .set('Take', take)
      .set('Page', page);

    return this.http.get<CoachesResponse>(
      `${this.baseUrl}/train/${trainId}`,
      {
        headers: this.headers,
        params,
      }
    );
  }

  // Filter coaches by train ID and class
  filterCoaches(
    trainId: number,
    coachClass: string,
    take: number = 8,
    page: number = 1
  ): Observable<CoachesResponse> {
    const params = new HttpParams()
      .set('trainId', trainId)
      .set('class', coachClass)
      .set('Take', take)
      .set('Page', page);

    return this.http.get<CoachesResponse>(
      `${this.baseUrl}/filter`,
      {
        headers: this.headers,
        params,
      }
    );
  }
}
