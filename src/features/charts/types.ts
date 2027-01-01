export interface ParcelStatPoint {
  flight_id: string;
  recorded_at: string;
  flight_type: string;
  water_pct: number | null;
  gap_pct: number | null;
  water_area_m2?: number | null;
  water_zones?: number | null;
  veg_cover_pct?: number | null;
  weed_pct?: number | null;
}

export interface ParcelStatsResponse {
  parcel_id: string;
  items: ParcelStatPoint[];
}

export interface WeatherPoint {
  recorded_at: string;
  rainfall_mm: number | null;
}

export interface FarmWeatherResponse {
  farm_id: string;
  items: WeatherPoint[];
}

export interface TimedPoint<T> {
  time: number;
  point: T;
}
