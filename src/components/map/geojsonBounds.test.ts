import { describe, expect, it } from 'vitest';
import type { GeoJSON as GeoJSONData } from 'geojson';
import { getGeoJsonBounds } from './geojsonBounds';

const polygon: GeoJSONData = {
  type: 'Polygon',
  coordinates: [
    [
      [27.101, 44.55],
      [27.103, 44.55],
      [27.103, 44.552],
      [27.101, 44.552],
      [27.101, 44.55],
    ],
  ],
};

describe('getGeoJsonBounds', () => {
  it('calculează bounds pentru o geometrie 4326 fără transformări', () => {
    expect(getGeoJsonBounds(polygon)).toEqual([
      [27.101, 44.55],
      [27.103, 44.552],
    ]);
  });

  it('acceptă FeatureCollection și GeometryCollection', () => {
    const featureCollection: GeoJSONData = {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: {}, geometry: polygon },
        {
          type: 'Feature',
          properties: {},
          geometry: { type: 'Point', coordinates: [27.09, 44.56] },
        },
      ],
    };

    expect(getGeoJsonBounds(featureCollection)).toEqual([
      [27.09, 44.55],
      [27.103, 44.56],
    ]);
  });

  it('acceptă un bbox și întoarce null pentru date lipsă sau invalide', () => {
    expect(getGeoJsonBounds([27.1, 44.5, 27.2, 44.6])).toEqual([
      [27.1, 44.5],
      [27.2, 44.6],
    ]);
    expect(getGeoJsonBounds(null)).toBeNull();
    expect(getGeoJsonBounds(undefined)).toBeNull();
    expect(getGeoJsonBounds({ type: 'GeometryCollection', geometries: [] })).toBeNull();
  });
});
