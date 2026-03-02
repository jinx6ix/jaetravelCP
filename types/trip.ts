export interface Trip {
  id: string;
  date: string;
  car: string;
  place: string;
  tour_type: string;
  cost?: number;
  duration?: string;
  passengers?: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TripFormData {
  date: string;
  car: string;
  place: string;
  tour_type: string;
  cost?: string;
  duration?: string;
  passengers?: string;
  notes?: string;
}
