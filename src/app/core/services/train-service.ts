import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import { TrainDetailsResponse, TrainResponse } from './models/train-models';

@Injectable({
  providedIn: 'root',
})
export class TrainService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getTrains(take: number = 8, page: number = 1): Observable<TrainResponse> {
    const params = new HttpParams().set('Take', take).set('Page', page);

    return this.http.get<TrainResponse>(`${this.baseUrl}/trains`, { params });
  }

  getTrain(id: number): Observable<TrainDetailsResponse> {
    return this.http.get<TrainDetailsResponse>(`${this.baseUrl}/trains/${id}`);
  }

  searchTrains(query: string, take: number = 8, page: number = 1): Observable<TrainResponse> {
    const params = new HttpParams().set('query', query).set('Take', take).set('Page', page);

    return this.http.get<TrainResponse>(`${this.baseUrl}/trains/search`, { params });
  }

  filterTrains(
    origin?: string,
    destination?: string,
    take: number = 8,
    page: number = 1,
  ): Observable<TrainResponse> {
    let params = new HttpParams().set('Take', take).set('Page', page);

    if (origin) params = params.set('origin', origin);
    if (destination) params = params.set('destination', destination);

    return this.http.get<TrainResponse>(`${this.baseUrl}/trains/filter`, { params });
  }
}
