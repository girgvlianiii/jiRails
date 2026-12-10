export interface ApiMeta {
  name: string;
  description: string;
  website: string;
  location: string;
  email: string;
}

export interface Seat {
  id: number;
  number: string;
  coachId: number;
}

export interface SeatsResponse {
  data: Seat[];
  meta: ApiMeta;
}

export interface SeatAvailability {
  id: number;
  number: string;
  coachId: number;
  isAvailable: boolean;
}

export interface SeatAvailabilityResponse {
  data: SeatAvailability[];
  meta: ApiMeta;
}

export interface SeatAvailabilityParams {
  scheduleId: number;
  coachId: number;
  travelDate: string;
}
