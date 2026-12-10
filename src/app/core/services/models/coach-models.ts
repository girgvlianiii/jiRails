export interface Coach {
  id: number;
  number: number;
  class: string;
  price: number;
  trainId: number;
  seatCount: number;
}

export interface CoachesResponse {
  data: {
    items: Coach[];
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