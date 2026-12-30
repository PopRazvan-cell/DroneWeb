import type { FeatureCollection, Geometry } from 'geojson';
import type { components } from '@/api/schema';

export type ParcelOut = components['schemas']['ParcelOut'];
export type FlightOut = components['schemas']['FlightOut'];
export type ClassInfo = components['schemas']['ClassInfo'];

export type AnalysisStatus = 'pending' | 'processing' | 'succeeded' | 'failed';

export interface AnalysisSummary {
  id: string;
  status: AnalysisStatus;
  water_pct: number | null;
  water_area_m2: number | null;
  water_zones: number | null;
  gap_pct: number | null;
  veg_cover_pct: number | null;
  weed_pct: number | null;
}

export interface ParcelTimelineItem {
  flight: FlightOut;
  orthomosaic_id: string | null;
  analysis_status: AnalysisStatus;
  analysis: AnalysisSummary | null;
}

export interface ParcelTimelineResponse {
  parcel_id: string;
  items: ParcelTimelineItem[];
}

export interface DetectionProperties {
  class_code?: number;
  area_m2?: number;
  confidence?: number;
  [key: string]: unknown;
}

export type DetectionCollection = FeatureCollection<Geometry, DetectionProperties>;

export interface SelectedDetection {
  analysisId: string;
  classCode: number;
  areaM2: number;
  confidence: number;
}

export type KpiKey =
  'water_pct' | 'water_area_m2' | 'water_zones' | 'gap_pct' | 'veg_cover_pct' | 'weed_pct';
