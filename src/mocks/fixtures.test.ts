import { readFileSync } from 'node:fs';
import path from 'node:path';
import Ajv2020, { type ValidateFunction } from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import captureSummaryFixture from './fixtures/capture-summary.json';
import classesFixture from './fixtures/classes.json';
import cropsFixture from './fixtures/crops.json';
import detectionsFixture from './fixtures/detections.json';
import farmsFixture from './fixtures/farms.json';
import flightsFixture from './fixtures/flights.json';
import healthFixture from './fixtures/health.json';
import parcelsFixture from './fixtures/parcels.json';
import timelineFixture from './fixtures/parcel-timeline.json';
import weatherFixture from './fixtures/weather.json';

type JsonObject = Record<string, unknown>;

type OpenApiDocument = {
  paths: Record<
    string,
    Record<
      string,
      {
        responses?: Record<string, { content?: Record<string, { schema?: JsonObject }> }>;
      }
    >
  >;
  components?: JsonObject;
};

const openapi = JSON.parse(
  readFileSync(path.resolve(process.cwd(), 'src/api/openapi.json'), 'utf8'),
) as OpenApiDocument;

function responseSchema(pathKey: string, method: string, status = '200'): JsonObject {
  const schema =
    openapi.paths[pathKey]?.[method]?.responses?.[status]?.content?.['application/json']?.schema;
  if (!schema) {
    throw new Error(`Nu există schema pentru ${method.toUpperCase()} ${pathKey} (${status}).`);
  }
  return schema;
}

function compileResponseSchema(pathKey: string, method: string, status = '200'): ValidateFunction {
  const ajv = new Ajv2020({ strict: false, allErrors: true });
  addFormats(ajv);
  return ajv.compile({
    ...responseSchema(pathKey, method, status),
    components: openapi.components,
  });
}

const cases = [
  {
    name: 'classes.json',
    fixture: classesFixture,
    path: '/api/v1/meta/classes',
    method: 'get',
  },
  {
    name: 'health.json',
    fixture: healthFixture,
    path: '/api/v1/healthz',
    method: 'get',
  },
  {
    name: 'farms.json',
    fixture: farmsFixture,
    path: '/api/v1/farms',
    method: 'get',
  },
  {
    name: 'parcels.json',
    fixture: parcelsFixture,
    path: '/api/v1/parcels',
    method: 'get',
  },
  {
    name: 'flights.json',
    fixture: flightsFixture,
    path: '/api/v1/flights',
    method: 'get',
  },
  {
    name: 'crops.json',
    fixture: cropsFixture,
    path: '/api/v1/parcels/{parcel_id}/crops',
    method: 'get',
  },
  {
    name: 'capture-summary.json',
    fixture: captureSummaryFixture,
    path: '/api/v1/flights/{flight_id}/capture-summary',
    method: 'get',
  },
];

describe('fixtures MSW', () => {
  it.each(cases)('$name validează contra schemei OpenAPI de răspuns', (entry) => {
    const validate = compileResponseSchema(entry.path, entry.method);

    expect(validate(entry.fixture), JSON.stringify(validate.errors, null, 2)).toBe(true);
  });

  it('conține minimul cerut: o fermă, 3 parcele și 3 zboruri', () => {
    expect(farmsFixture.items.length).toBeGreaterThanOrEqual(1);
    expect(parcelsFixture.items.length).toBeGreaterThanOrEqual(3);
    expect(flightsFixture.items.length).toBeGreaterThanOrEqual(3);
  });

  it('are relații coerente între ferme, parcele, zboruri și culturi', () => {
    const farmIds = new Set(farmsFixture.items.map((farm) => farm.id));
    const parcelIds = new Set(parcelsFixture.items.map((parcel) => parcel.id));

    expect(parcelsFixture.items.every((parcel) => farmIds.has(parcel.farm_id))).toBe(true);
    expect(flightsFixture.items.every((flight) => parcelIds.has(flight.parcel_id))).toBe(true);
    expect(cropsFixture.every((crop) => parcelIds.has(crop.parcel_id))).toBe(true);
  });

  it('leagă timeline-ul și detecțiile W08 de zborurile, parcelele și clasele existente', () => {
    const parcelIds = new Set(parcelsFixture.items.map((parcel) => parcel.id));
    const flightIds = new Set(flightsFixture.items.map((flight) => flight.id));
    const classCodes = new Set(classesFixture.map((classInfo) => classInfo.code));
    const timelineEntries = timelineFixture as Array<{
      parcel_id: string;
      items: Array<{
        flight: { id: string; parcel_id: string };
        analysis: { id: string } | null;
      }>;
    }>;
    const detections = detectionsFixture as Record<
      string,
      {
        type: string;
        features: Array<{ properties: { class_code: number } }>;
      }
    >;

    expect(timelineEntries.length).toBeGreaterThan(0);
    for (const entry of timelineEntries) {
      expect(parcelIds.has(entry.parcel_id)).toBe(true);
      for (const item of entry.items) {
        expect(parcelIds.has(item.flight.parcel_id)).toBe(true);
        expect(flightIds.has(item.flight.id)).toBe(true);
        if (item.analysis) {
          const collection = detections[item.analysis.id];
          expect(collection?.type).toBe('FeatureCollection');
          expect(
            collection?.features.every((feature) => classCodes.has(feature.properties.class_code)),
          ).toBe(true);
        }
      }
    }
  });

  it('leagă vremea W09 de o fermă existentă și are precipitații valide', () => {
    const farmIds = new Set(farmsFixture.items.map((farm) => farm.id));
    const weather = weatherFixture as {
      farm_id: string;
      items: Array<{ recorded_at: string; rainfall_mm: number }>;
    };

    expect(farmIds.has(weather.farm_id)).toBe(true);
    expect(weather.items.length).toBeGreaterThan(0);
    expect(
      weather.items.every(
        (item) =>
          Number.isFinite(Date.parse(item.recorded_at)) &&
          Number.isFinite(item.rainfall_mm) &&
          item.rainfall_mm >= 0,
      ),
    ).toBe(true);
  });
});
