// TODO api-request: GET /parcels/{id}/timeline și GET /analyses/{id}/detections.geojson
// nu există încă în openapi.json (vin cu H4). Până atunci sunt servite de MSW din fixtures.
import { ApiError, NetworkError } from '@/api/client';
import { resolveApiUrl } from '@/components/map';
import { i18n } from '@/lib/i18n';
import type { DetectionCollection, ParcelTimelineResponse } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (isRecord(error) && error.name === 'AbortError')
  );
}

function toError(response: Response, body: unknown): ApiError {
  const fallbackTitle = response.statusText.trim() || `HTTP ${response.status}`;

  if (isRecord(body)) {
    const title = typeof body.title === 'string' && body.title ? body.title : fallbackTitle;
    const detail = typeof body.detail === 'string' && body.detail ? body.detail : title;
    const type = typeof body.type === 'string' && body.type ? body.type : 'about:blank';
    return new ApiError({ status: response.status, title, detail, type });
  }

  return new ApiError({
    status: response.status,
    title: fallbackTitle,
    detail: fallbackTitle,
    type: 'about:blank',
  });
}

async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const token = import.meta.env.VITE_DEV_TOKEN;
  const headers: Record<string, string> = { Accept: 'application/json, application/geo+json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(resolveApiUrl(url), { signal, headers });
  } catch (cause) {
    if (isAbortError(cause)) {
      throw cause;
    }
    throw new NetworkError(i18n.errors.network, { cause });
  }

  if (!response.ok) {
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      body = undefined;
    }
    throw toError(response, body);
  }

  try {
    return await response.json();
  } catch {
    throw new ApiError({
      status: response.status,
      title: i18n.errors.unexpectedTitle,
      detail: i18n.errors.emptyResponseDetail,
      type: 'about:blank',
    });
  }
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
  const data = await fetchJson(`/api/v1/parcels/${encodeURIComponent(parcelId)}/timeline`, signal);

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
  const data = await fetchJson(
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
