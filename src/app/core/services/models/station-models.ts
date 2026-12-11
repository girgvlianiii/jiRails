import { ApiMeta } from './seat-models';

export interface Station {
  id: number;
  name: string;
}

export interface StationResponse {
  data: Station[];
  meta: ApiMeta;
}


