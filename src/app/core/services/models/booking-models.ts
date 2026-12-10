import { ApiMeta } from "./seat-models";

export interface CreateBookingRequest {
  scheduleId: number;
  seatId: number[];
  travelDate: string;
}

export interface BookingResponse {
  data: number;
  meta: ApiMeta;
}
