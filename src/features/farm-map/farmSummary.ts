// TODO api-request: GET /api/v1/farms/{farm_id}/summary nu există încă în openapi.json (vine cu H4).
// Până când endpoint-ul va fi publicat, folosim fixture-ul de mai jos; când apare, se înlocuiește
// cu un hook TanStack Query tipat din src/api/schema.d.ts.
import farmSummaryJson from '@/mocks/fixtures/farm-summary.json';

export interface FarmSummaryItem {
  parcel_id: string;
  water_pct: number | null;
  water_trend_pct: number | null;
  gap_pct: number | null;
  gap_trend_pct: number | null;
}

interface FarmSummaryFixture {
  farm_id: string;
  items: FarmSummaryItem[];
}

const farmSummaryFixtures: FarmSummaryFixture[] = [farmSummaryJson as FarmSummaryFixture];

function fallbackIndexForName(name: string, index: number, count: number): number {
  const normalized = name.toLowerCase();
  if (normalized.includes('water') || normalized.includes('apă') || normalized.includes('apa')) {
    return 0 % count;
  }
  if (
    normalized.includes('porumb') ||
    normalized.includes('corn') ||
    normalized.includes('gaps_rows')
  ) {
    return 1 % count;
  }
  if (
    normalized.includes('grâu') ||
    normalized.includes('grau') ||
    normalized.includes('wheat') ||
    normalized.includes('gaps_dense')
  ) {
    return 2 % count;
  }
  return index % count;
}

export function buildSummaryByParcel(
  farmId: string | undefined,
  parcels: readonly { id: string; name?: string }[],
): Map<string, FarmSummaryItem> {
  const result = new Map<string, FarmSummaryItem>();
  if (parcels.length === 0) {
    return result;
  }

  const exactFixture = farmSummaryFixtures.find((fixture) => fixture.farm_id === farmId);
  if (
    exactFixture &&
    parcels.some((parcel) => exactFixture.items.some((item) => item.parcel_id === parcel.id))
  ) {
    for (const parcel of parcels) {
      const item = exactFixture.items.find((entry) => entry.parcel_id === parcel.id);
      if (item) {
        result.set(parcel.id, item);
      }
    }
    return result;
  }

  // Fallback demo cât timp endpoint-ul lipsește: API-ul real poate avea alte ID-uri de parcelă
  // decât fixture-ul, așa că mapăm valorile fixture-ului în ordinea parcelor primite.
  const sourceItems = farmSummaryFixtures[0]?.items ?? [];
  if (sourceItems.length === 0) {
    return result;
  }

  parcels.forEach((parcel, index) => {
    const item = sourceItems[fallbackIndexForName(parcel.name ?? '', index, sourceItems.length)];
    if (item) {
      result.set(parcel.id, { ...item, parcel_id: parcel.id });
    }
  });

  return result;
}
