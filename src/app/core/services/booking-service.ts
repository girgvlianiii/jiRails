
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment.development';
import {
  BookingResponse,
  CreateBookingRequest,
  GetBookingByIdResponse,
  MyBookingsResponse,
  UpdateBookingRequest,
  UpdateBookingResponse,
} from './models/booking-models';
import { TokenService } from './token-service';

@Injectable({
  providedIn: 'root',
})
export class BookingsService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;
  private tokenService = inject(TokenService);

  createBooking(booking: CreateBookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(
      `${this.baseUrl}/bookings`,
      booking,
      {
        headers: {
          accept: '*/*',
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
          'Content-Type': 'application/json',
        },
      },
    );
  }

  getMyBookings(
    take: number = 8,
    page: number = 1,
  ): Observable<MyBookingsResponse> {
    const params = new HttpParams()
      .set('Take', take)
      .set('Page', page);

    return this.http.get<MyBookingsResponse>(
      `${this.baseUrl}/bookings`,
      {
        params,
        headers: {
          accept: '*/*',
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        },
      },
    );
  }

  getBookingById(id: number): Observable<GetBookingByIdResponse> {
    return this.http.get<GetBookingByIdResponse>(
      `${this.baseUrl}/bookings/${id}`,
      {
        headers: {
          accept: '*/*',
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        },
      },
    );
  }

  updateBooking(
    id: number,
    body: UpdateBookingRequest,
  ): Observable<UpdateBookingResponse> {
    return this.http.put<UpdateBookingResponse>(
      `${this.baseUrl}/bookings/${id}`,
      body,
      {
        headers: {
          accept: '*/*',
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
          'Content-Type': 'application/json',
        },
      },
    );
  }

  deleteBooking(id: number): Observable<UpdateBookingResponse> {
    return this.http.delete<UpdateBookingResponse>(
      `${this.baseUrl}/bookings/${id}`,
      {
        headers: {
          accept: '*/*',
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        },
      },
    );
  }

  getBookingsByDate(
    from: string,
    to: string,
    take: number = 8,
    page: number = 1,
  ): Observable<MyBookingsResponse> {
    const params = new HttpParams()
      .set('from', from)
      .set('to', to)
      .set('Take', take)
      .set('Page', page);

    return this.http.get<MyBookingsResponse>(
      `${this.baseUrl}/api/bookings/filter`,
      {
        params,
        headers: {
          accept: '*/*',
          Authorization: `Bearer ${this.tokenService.getAccessToken()}`,
        },
      },
    );
  }
}
