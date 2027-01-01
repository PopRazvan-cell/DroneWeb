// TODO api-request: GET /parcels/{id}/timeline și GET /analyses/{id}/detections.geojson
// nu există încă în openapi.json (vin cu H4). Până atunci sunt servite de MSW din fixtures.
import { ApiError } from '@/api/client';
import { fetchApiJson } from '@/api/json';
import { i18n } from '@/lib/i18n';
import type { DetectionCollection, ParcelTimelineResponse } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isTimelineResponse(value: unknown): value is ParcelTimelineResponse {
  return (
    isRecord(value) &&
    typeof value.parcel_id === 'string' &&
    Array.isArray(value.items) &&
    value.items.every(
      (item) =>
        isRecord(item) &&
        isRecord(item.flight) &&
        typeof item.flight.id === 'string' &&
        (item.orthomosaic_id === null || typeof item.orthomosaic_id === 'string') &&
        (item.analysis === null || isRecord(item.analysis)),
    )
  );
}

function isDetectionCollection(value: unknown): value is DetectionCollection {
  return (
    isRecord(value) &&
    value.type === 'FeatureCollection' &&
    Array.isArray(value.features) &&
    value.features.every(
      (feature) =>
        isRecord(feature) &&
        feature.type === 'Feature' &&
        isRecord(feature.geometry) &&
        (feature.properties === null || isRecord(feature.properties)),
    )
  );
}

export async function fetchParcelTimeline(
  parcelId: string,
  signal?: AbortSignal,
): Promise<ParcelTimelineResponse> {
  const data = await fetchApiJson(
    `/api/v1/parcels/${encodeURIComponent(parcelId)}/timeline`,
    signal,
  );

  if (!isTimelineResponse(data)) {
    throw new ApiError({
      status: 200,
      title: i18n.errors.unexpectedTitle,
      detail: i18n.parcelDetail.invalidTimeline,
      type: 'about:blank',
    });
  }

  return data;
}

export async function fetchAnalysisDetections(
  analysisId: string,
  signal?: AbortSignal,
): Promise<DetectionCollection> {
  const data = await fetchApiJson(
    `/api/v1/analyses/${encodeURIComponent(analysisId)}/detections.geojson`,
    signal,
  );

  if (!isDetectionCollection(data)) {
    throw new ApiError({
      status: 200,
      title: i18n.errors.unexpectedTitle,
      detail: i18n.parcelDetail.invalidDetections,
      type: 'about:blank',
    });
  }

  return data;
}
