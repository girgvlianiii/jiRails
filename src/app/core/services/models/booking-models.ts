import { ApiMeta } from './seat-models';

export interface CreateBookingRequest {
  scheduleId: number;
  seatId: number[];
  travelDate: string;
}

export interface BookingResponse {
  data: number;
  meta: ApiMeta;
}

export interface MyBooking {
  id: number;
  travelDate: string;
  scheduleId: number;
  origin: string;
  destination: string;
  departureTime: string;
  price: number;
  seatId: number;
  seatNumber: string;
  coachNumber: number;
  coachClass: string;
  trainNumber: number;
  trainName: string;
  createdAt: string;
}

export interface MyBookingsResponse {
  data: {
    items: MyBooking[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    hasMore: boolean;
  };
  meta: ApiMeta;
}

export interface GetBookingByIdResponse {
  data: MyBooking;
  meta: ApiMeta;
}

export interface UpdateBookingResponse {
  data: number;
  meta: ApiMeta;
}

export interface UpdateBookingRequest {
  travelDate: string;
}
