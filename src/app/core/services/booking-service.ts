import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment.development';
import { BookingResponse, CreateBookingRequest } from './models/booking-models';
import { TokenService } from './token-service';

@Injectable({
  providedIn: 'root',
})
export class BookingsService {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/bookings`;
  tokenService = inject(TokenService);

  createBooking(booking: CreateBookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(this.baseUrl, booking, {
      headers: {
        accept: '*/*',
        Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        'Content-Type': 'application/json',
      },
    });
  }
}
