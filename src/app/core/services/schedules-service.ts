
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment.development';
import {
  ScheduleDetailsResponse,
  ScheduleFilterParams,
  ScheduleResponse,
  SchedulesResponse
} from './models/schedule-models';

@Injectable({
  providedIn: 'root',
})
export class SchedulesService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/schedules`;

  private headers = {
    accept: '*/*'
  };

  // Get schedules for a specific train
  getSchedules(
    trainId: number,
    take: number = 3,
    page: number = 1
  ): Observable<ScheduleResponse> {
    const params = new HttpParams()
      .set('trainId', trainId)
      .set('Take', take)
      .set('Page', page);

    return this.http.get<ScheduleResponse>(this.baseUrl, {
      headers: this.headers,
      params
    });
  }

  // Get schedule by ID
  getSchedulesById(id: number): Observable<ScheduleDetailsResponse> {
    return this.http.get<ScheduleDetailsResponse>(
      `${this.baseUrl}/${id}`,
      { headers: this.headers }
    );
  }

  // Search schedules
  scheduleSearch(
    query: string,
    take: number = 3,
    page: number = 1
  ): Observable<SchedulesResponse> {
    const params = new HttpParams()
      .set('query', query)
      .set('Take', take)
      .set('Page', page);

    return this.http.get<SchedulesResponse>(
      `${this.baseUrl}/search`,
      { headers: this.headers, params }
    );
  }

  // Filter schedules by stations
  getFilteredSchedules(
    filters: ScheduleFilterParams
  ): Observable<SchedulesResponse> {
    let params = new HttpParams();

    if (filters.originStationId !== undefined) {
      params = params.set('originStationId', filters.originStationId);
    }

    if (filters.destinationStationId !== undefined) {
      params = params.set('destinationStationId', filters.destinationStationId);
    }

    if (filters.Take !== undefined) {
      params = params.set('Take', filters.Take);
    }

    if (filters.Page !== undefined) {
      params = params.set('Page', filters.Page);
    }

    return this.http.get<SchedulesResponse>(
      `${this.baseUrl}/filter`,
      { headers: this.headers, params }
    );
  }
}
