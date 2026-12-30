import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { GeoJSON as GeoJSONData } from 'geojson';
import { apiClient, unwrap } from '@/api/client';
import { queryKeys } from '@/api/queryKeys';
import { getGeoJsonBounds } from '@/components/map';
import { buildSummaryByParcel } from './farmSummary';
import type { CropOut, FarmMapItem, FlightOut } from './types';

function latestFlightForParcel(flights: readonly FlightOut[], parcelId: string): FlightOut | null {
  let latest: FlightOut | null = null;
  for (const flight of flights) {
    if (flight.parcel_id !== parcelId) {
      continue;
    }
    if (!latest || new Date(flight.flown_at).getTime() > new Date(latest.flown_at).getTime()) {
      latest = flight;
    }
  }
  return latest;
}

export function latestCropName(crops: readonly CropOut[]): string | null {
  if (crops.length === 0) {
    return null;
  }
  const sorted = [...crops].sort(
    (a, b) =>
      b.season - a.season || new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  return sorted[0]?.crop ?? null;
}

export function useFarmParcels(farmId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.parcels.list(farmId),
    queryFn: ({ signal }) =>
      unwrap(
        apiClient.GET('/api/v1/parcels', {
          params: { query: { farm_id: farmId ?? '', limit: 200 } },
          signal,
        }),
      ),
    enabled: Boolean(farmId),
  });
}

export function useFlights() {
  return useQuery({
    queryKey: queryKeys.flights.list(),
    queryFn: ({ signal }) =>
      unwrap(
        apiClient.GET('/api/v1/flights', {
          params: { query: { limit: 200 } },
          signal,
        }),
      ),
  });
}

export function useParcelCrops(parcelId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.parcels.crops(parcelId ?? ''),
    queryFn: ({ signal }) =>
      unwrap(
        apiClient.GET('/api/v1/parcels/{parcel_id}/crops', {
          params: { path: { parcel_id: parcelId ?? '' } },
          signal,
        }),
      ),
    enabled: Boolean(parcelId),
  });
}

export function useFarmMapData(farmId: string | undefined) {
  const parcelsQuery = useFarmParcels(farmId);
  const flightsQuery = useFlights();

  const items = useMemo<FarmMapItem[]>(() => {
    const parcels = parcelsQuery.data?.items ?? [];
    const flights = flightsQuery.data?.items ?? [];
    const summaryByParcel = buildSummaryByParcel(farmId, parcels);

    return parcels.map((parcel) => {
      const summary = summaryByParcel.get(parcel.id);
      const lastFlight = latestFlightForParcel(flights, parcel.id);

      return {
        id: parcel.id,
        name: parcel.name,
        areaHa: parcel.area_ha,
        waterPct: summary?.water_pct ?? null,
        gapPct: summary?.gap_pct ?? null,
        waterTrendPct: summary?.water_trend_pct ?? null,
        gapTrendPct: summary?.gap_trend_pct ?? null,
        lastFlightAt: lastFlight?.flown_at ?? null,
        bounds: getGeoJsonBounds(parcel.geom as unknown as GeoJSONData),
        parcel,
      };
    });
  }, [farmId, parcelsQuery.data, flightsQuery.data]);

  const error = parcelsQuery.error ?? flightsQuery.error ?? null;

  return {
    items,
    isPending: parcelsQuery.isPending || flightsQuery.isPending,
    error,
  };
}
