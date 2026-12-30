import type { components } from '@/api/schema';
import type { MapBounds } from '@/components/map';

export type FarmKpiMetric = 'water' | 'gap';

export type ParcelOut = components['schemas']['ParcelOut'];
export type FlightOut = components['schemas']['FlightOut'];
export type CropOut = components['schemas']['CropOut'];

export interface ParcelListItem {
  id: string;
  name: string;
  areaHa: number;
  waterPct: number | null;
  gapPct: number | null;
  lastFlightAt: string | null;
  bounds: MapBounds | null;
}

export interface FarmMapItem extends ParcelListItem {
  parcel: ParcelOut;
  waterTrendPct: number | null;
  gapTrendPct: number | null;
}
