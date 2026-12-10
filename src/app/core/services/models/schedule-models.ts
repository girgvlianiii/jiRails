export interface Schedule {
  id: number;
  origin: string;
  destination: string;
  departureTime: string;
  trainId: number;
  trainName: string;
  trainNumber: number;
}

export interface ScheduleResponse {
  data: {
    items: Schedule[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    hasMore: boolean;
  };
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
  
}


export interface ScheduleDetails {
  id: number;
  origin: string;
  destination: string;
  departureTime: string;
  trainId: number;
  trainName: string;
  trainNumber: number;
  trainThumbnail: string;
  totalBookings: number;
}

export interface ScheduleDetailsResponse {
  data: ScheduleDetails;
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface SchedulesResponse {
  data: {
    items: Schedule[];
    currentPage: number;
    totalPages: number;
    totalCount: number;
    pageSize: number;
    hasMore: boolean;
  };
  meta: {
    name: string;
    description: string;
    website: string;
    location: string;
    email: string;
  };
}

export interface ScheduleFilterParams {
  originStationId?: number;
  destinationStationId?: number;
  Take?: number;
  Page?: number;
}