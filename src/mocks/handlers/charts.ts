// TODO api-request: endpoint-urile de statistici parcelă și vreme fermă nu există încă
// în openapi.json (H4). Până la livrare sunt simulate aici din fixtures.
import { http, HttpResponse } from 'msw';
import type {
  FarmWeatherResponse,
  ParcelStatPoint,
  ParcelStatsResponse,
  WeatherPoint,
} from '@/features/charts/types';
import timelineJson from '../fixtures/parcel-timeline.json';
import weatherJson from '../fixtures/weather.json';
import { respondWithScenario } from '../scenario';

interface TimelineFixtureItem {
  flight: {
    id: string;
    flown_at: string;
    type: string;
  };
  analysis: {
    water_pct: number | null;
    gap_pct: number | null;
    water_area_m2: number | null;
    water_zones: number | null;
    veg_cover_pct: number | null;
    weed_pct: number | null;
  } | null;
}

interface TimelineFixtureEntry {
  parcel_id: string;
  items: TimelineFixtureItem[];
}

const timelineFixtures = timelineJson as unknown as TimelineFixtureEntry[];
const weatherFixtures = [weatherJson as unknown as FarmWeatherResponse];

function filterByRange<T extends { recorded_at: string }>(items: readonly T[], url: URL): T[] {
  const fromRaw = url.searchParams.get('from');
  const toRaw = url.searchParams.get('to');
  const from = fromRaw ? Date.parse(fromRaw) : null;
  const to = toRaw ? Date.parse(toRaw) : null;

  return items.filter((item) => {
    const timestamp = Date.parse(item.recorded_at);
    if (!Number.isFinite(timestamp)) {
      return false;
    }
    if (from !== null && Number.isFinite(from) && timestamp < from) {
      return false;
    }
    if (to !== null && Number.isFinite(to) && timestamp > to) {
      return false;
    }
    return true;
  });
}

function statsForParcel(parcelId: string): ParcelStatsResponse {
  const entry = timelineFixtures.find((fixture) => fixture.parcel_id === parcelId);
  const items: ParcelStatPoint[] = (entry?.items ?? []).map((item) => ({
    flight_id: item.flight.id,
    recorded_at: item.flight.flown_at,
    flight_type: item.flight.type,
    water_pct: item.analysis?.water_pct ?? null,
    gap_pct: item.analysis?.gap_pct ?? null,
    water_area_m2: item.analysis?.water_area_m2 ?? null,
    water_zones: item.analysis?.water_zones ?? null,
    veg_cover_pct: item.analysis?.veg_cover_pct ?? null,
    weed_pct: item.analysis?.weed_pct ?? null,
  }));

  return { parcel_id: parcelId, items };
}

export const chartHandlers = [
  http.get<{ parcel_id: string }>('*/api/v1/parcels/:parcel_id/stats', ({ request, params }) =>
    respondWithScenario({
      normal: () => {
        const response = statsForParcel(params.parcel_id);
        return HttpResponse.json<ParcelStatsResponse>({
          ...response,
          items: filterByRange(response.items, new URL(request.url)),
        });
      },
      empty: () =>
        HttpResponse.json<ParcelStatsResponse>({ parcel_id: params.parcel_id, items: [] }),
    }),
  ),
  http.get<{ farm_id: string }>('*/api/v1/farms/:farm_id/weather', ({ request, params }) =>
    respondWithScenario({
      normal: () => {
        const fixture = weatherFixtures.find((entry) => entry.farm_id === params.farm_id);
        const items: WeatherPoint[] = fixture?.items ?? [];
        return HttpResponse.json<FarmWeatherResponse>({
          farm_id: params.farm_id,
          items: filterByRange(items, new URL(request.url)),
        });
      },
      empty: () => HttpResponse.json<FarmWeatherResponse>({ farm_id: params.farm_id, items: [] }),
    }),
  ),
];
