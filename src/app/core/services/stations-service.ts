import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { from, Observable } from 'rxjs';
import { Station, StationResponse } from './models/station-models';
import { TokenService } from './token-service';

@Injectable({
  providedIn: 'root',
})
export class StationsService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;
  private tokenService = inject(TokenService);

  getStations(): Observable<StationResponse> {
    return this.http.get<StationResponse>(`${this.baseUrl}/stations`, {
      headers: {
        accept: 'text/plain',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }

  getStationsFrom(fromId: number): Observable<StationResponse> {
    return this.http.get<StationResponse>(`${this.baseUrl}/stations/from/${fromId}`, {
      headers: {
        accept: 'text/plain',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }

  getStationsTo(toId: number): Observable<StationResponse> {
    return this.http.get<StationResponse>(`${this.baseUrl}/stations/to/${toId}`, {
      headers: {
        accept: 'text/plain',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
      },
    });
  }
}
