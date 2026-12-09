export interface Train {
  id: number;
  number: number;
  name: string;
  thumbnail: string;
  coachesCount: number;
  totalSeats: number;
}

export interface TrainMeta {
  name: string;
  description: string;
  website: string;
  location: string;
  email: string;
}

export interface TrainResponse {
  data: {
    items: Train[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    hasMore: boolean;
  };
  meta: TrainMeta;
}

export interface TrainSchedule {
  id: number;
  origin: string;
  destination: string;
  departureTime: string;
  trainId: number;
  trainName: string;
  trainNumber: number;
}

export interface TrainCoach {
  id: number;
  number: number;
  class: string;
  price: number;
  trainId: number;
  seatCount: number;
}

export interface TrainDetails extends Train {
  schedules: TrainSchedule[];
  coaches: TrainCoach[];
}

export interface TrainDetailsResponse {
  data: TrainDetails;
  meta: TrainMeta;
}
