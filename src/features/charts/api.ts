// TODO api-request: GET /parcels/{id}/stats și GET /farms/{id}/weather nu există încă în
// openapi.json (vin cu H4). Până atunci sunt servite de MSW din fixtures.
import { ApiError } from '@/api/client';
import { fetchApiJson } from '@/api/json';
import { i18n } from '@/lib/i18n';
import type {
  FarmWeatherResponse,
  ParcelStatPoint,
  ParcelStatsResponse,
  WeatherPoint,
} from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isFinite(value));
}

function isParcelStatPoint(value: unknown): value is ParcelStatPoint {
  return (
    isRecord(value) &&
    typeof value.flight_id === 'string' &&
    typeof value.recorded_at === 'string' &&
    typeof value.flight_type === 'string' &&
    isNullableNumber(value.water_pct) &&
    isNullableNumber(value.gap_pct)
  );
}

function isWeatherPoint(value: unknown): value is WeatherPoint {
  return (
    isRecord(value) && typeof value.recorded_at === 'string' && isNullableNumber(value.rainfall_mm)
  );
}

function isParcelStatsResponse(value: unknown): value is ParcelStatsResponse {
  return (
    isRecord(value) &&
    typeof value.parcel_id === 'string' &&
    Array.isArray(value.items) &&
    value.items.every(isParcelStatPoint)
  );
}

function isFarmWeatherResponse(value: unknown): value is FarmWeatherResponse {
  return (
    isRecord(value) &&
    typeof value.farm_id === 'string' &&
    Array.isArray(value.items) &&
    value.items.every(isWeatherPoint)
  );
}

export async function fetchParcelStats(
  parcelId: string,
  signal?: AbortSignal,
): Promise<ParcelStatsResponse> {
  const data = await fetchApiJson(`/api/v1/parcels/${encodeURIComponent(parcelId)}/stats`, signal);

  if (!isParcelStatsResponse(data)) {
    throw new ApiError({
      status: 200,
      title: i18n.errors.unexpectedTitle,
      detail: i18n.charts.invalidStats,
      type: 'about:blank',
    });
  }

  return data;
}

export async function fetchFarmWeather(
  farmId: string,
  signal?: AbortSignal,
  from?: string,
  to?: string,
): Promise<FarmWeatherResponse> {
  const query = new URLSearchParams();
  if (from) {
    query.set('from', from);
  }
  if (to) {
    query.set('to', to);
  }
  const queryString = query.toString();
  const data = await fetchApiJson(
    `/api/v1/farms/${encodeURIComponent(farmId)}/weather${queryString ? `?${queryString}` : ''}`,
    signal,
  );

  if (!isFarmWeatherResponse(data)) {
    throw new ApiError({
      status: 200,
      title: i18n.errors.unexpectedTitle,
      detail: i18n.charts.invalidWeather,
      type: 'about:blank',
    });
  }

  return data;
}
