import type { GeoJSON as GeoJSONData } from 'geojson';

export type MapBounds = [[number, number], [number, number]];

function visitCoordinates(
  coords: unknown,
  limits: { minLon: number; minLat: number; maxLon: number; maxLat: number },
): void {
  if (!Array.isArray(coords)) {
    return;
  }

  const [lon, lat] = coords;
  if (typeof lon === 'number' && typeof lat === 'number') {
    limits.minLon = Math.min(limits.minLon, lon);
    limits.maxLon = Math.max(limits.maxLon, lon);
    limits.minLat = Math.min(limits.minLat, lat);
    limits.maxLat = Math.max(limits.maxLat, lat);
    return;
  }

  for (const child of coords) {
    visitCoordinates(child, limits);
  }
}

function visitGeoJson(
  input: GeoJSONData,
  limits: { minLon: number; minLat: number; maxLon: number; maxLat: number },
): void {
  switch (input.type) {
    case 'FeatureCollection':
      for (const feature of input.features) {
        if (feature) {
          visitGeoJson(feature, limits);
        }
      }
      break;
    case 'Feature':
      if (input.geometry) {
        visitGeoJson(input.geometry, limits);
      }
      break;
    case 'GeometryCollection':
      for (const geometry of input.geometries) {
        visitGeoJson(geometry, limits);
      }
      break;
    default:
      visitCoordinates(input.coordinates, limits);
      break;
  }
}

export function getGeoJsonBounds(
  input: GeoJSONData | [number, number, number, number] | null | undefined,
): MapBounds | null {
  if (!input) {
    return null;
  }

  if (Array.isArray(input)) {
    if (input.length !== 4 || input.some((value) => typeof value !== 'number')) {
      return null;
    }
    const [west, south, east, north] = input;
    return [
      [west, south],
      [east, north],
    ];
  }

  const limits = {
    minLon: Number.POSITIVE_INFINITY,
    minLat: Number.POSITIVE_INFINITY,
    maxLon: Number.NEGATIVE_INFINITY,
    maxLat: Number.NEGATIVE_INFINITY,
  };

  visitGeoJson(input, limits);

  if (!Number.isFinite(limits.minLon) || !Number.isFinite(limits.minLat)) {
    return null;
  }

  return [
    [limits.minLon, limits.minLat],
    [limits.maxLon, limits.maxLat],
  ];
}
