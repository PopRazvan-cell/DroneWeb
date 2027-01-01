import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { resetMockDb } from './db';
import { coreHandlers, handlers } from './handlers';
import { chartHandlers } from './handlers/charts';
import { parcelDetailHandlers } from './handlers/parcel-detail';
import { tileHandlers } from './handlers/tiles';
import { resetMockServer, startMockServer, stopMockServer } from './server';
import { resetMockScenarioSettings, setMockScenarioOverride, setMockSlowDelayMs } from './scenario';

type OpenApiPathItem = Record<string, unknown>;

type OpenApiDocument = {
  paths: Record<string, OpenApiPathItem>;
};

const openapi = JSON.parse(
  readFileSync(path.resolve(process.cwd(), 'src/api/openapi.json'), 'utf8'),
) as OpenApiDocument;

function normalizeHandlerPath(predicate: unknown): string | null {
  if (typeof predicate !== 'string') {
    return null;
  }

  const withoutWildcardHost = predicate.startsWith('*/') ? predicate.slice(1) : predicate;
  return withoutWildcardHost.replace(/:([A-Za-z0-9_]+)/g, '{$1}');
}

function getHandlerInfo(handler: (typeof handlers)[number]): {
  method?: unknown;
  path?: unknown;
} {
  return (handler as unknown as { info?: { method?: unknown; path?: unknown } }).info ?? {};
}

function getMissingHandlerPaths(list: readonly (typeof handlers)[number][]): string[] {
  const missing: string[] = [];

  for (const handler of list) {
    const info = getHandlerInfo(handler);
    const method = typeof info.method === 'string' ? info.method.toLowerCase() : null;
    const normalizedPath = normalizeHandlerPath(info.path);

    if (!method || !normalizedPath || !openapi.paths[normalizedPath]?.[method]) {
      missing.push(`${String(info.method)} ${normalizedPath ?? String(info.path)}`);
    }
  }

  return missing;
}

describe('handlerele MSW', () => {
  it('fiecare cale și metodă de handler există în openapi.json', () => {
    expect(getMissingHandlerPaths(coreHandlers)).toEqual([]);
  });

  it('raportează separat handlerele marcate TODO api-request', () => {
    const tilesSource = readFileSync(
      path.resolve(process.cwd(), 'src/mocks/handlers/tiles.ts'),
      'utf8',
    );
    const parcelDetailSource = readFileSync(
      path.resolve(process.cwd(), 'src/mocks/handlers/parcel-detail.ts'),
      'utf8',
    );
    const chartsSource = readFileSync(
      path.resolve(process.cwd(), 'src/mocks/handlers/charts.ts'),
      'utf8',
    );

    expect(tilesSource).toContain('TODO api-request');
    expect(getMissingHandlerPaths(tileHandlers).length).toBeGreaterThan(0);
    expect(parcelDetailSource).toContain('TODO api-request');
    expect(getMissingHandlerPaths(parcelDetailHandlers).length).toBeGreaterThan(0);
    expect(chartsSource).toContain('TODO api-request');
    expect(getMissingHandlerPaths(chartHandlers).length).toBeGreaterThan(0);
  });
});

describe('handlerele MSW prin server', () => {
  beforeAll(() => {
    startMockServer();
  });

  afterEach(() => {
    resetMockDb();
    resetMockServer();
    resetMockScenarioSettings();
  });

  afterAll(() => {
    stopMockServer();
  });

  it('servește clasele din fixture', async () => {
    const response = await fetch('http://api.test/api/v1/meta/classes');

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
    const body = (await response.json()) as unknown[];
    expect(body).toHaveLength(9);
  });

  it('servește tilejson-ul și tile-urile PNG din fixtures', async () => {
    const tileJsonResponse = await fetch(
      'http://api.test/api/v1/dev/orthomosaics/demo/tilejson?layer=ortho',
    );
    expect(tileJsonResponse.status).toBe(200);
    const tileJson = (await tileJsonResponse.json()) as { tiles: string[] };
    expect(tileJson.tiles).toContain('/api/v1/dev/tiles/ortho/{z}/{x}/{y}.png');

    const tileResponse = await fetch('http://api.test/api/v1/dev/tiles/ortho/15/18850/11845.png');
    expect(tileResponse.status).toBe(200);
    expect(tileResponse.headers.get('content-type')).toBe('image/png');
    const bytes = new Uint8Array(await tileResponse.arrayBuffer());
    expect(bytes.length).toBeGreaterThan(100);
  });

  it('filtrează și paginează parcelele', async () => {
    const response = await fetch(
      'http://api.test/api/v1/parcels?farm_id=11111111-1111-4111-8111-111111111111&limit=2&offset=1',
    );

    expect(response.status).toBe(200);
    const body = (await response.json()) as { items: unknown[]; total: number };
    expect(body.total).toBe(3);
    expect(body.items).toHaveLength(2);
  });

  it('întoarce problem+json pentru o resursă inexistentă', async () => {
    const response = await fetch(
      'http://api.test/api/v1/farms/00000000-0000-4000-8000-000000000000',
    );

    expect(response.status).toBe(404);
    expect(response.headers.get('content-type')).toContain('application/problem+json');
    const body = (await response.json()) as {
      title: string;
      detail: string;
      status: number;
      type: string;
    };
    expect(body).toMatchObject({
      status: 404,
      title: 'Not Found',
      detail: 'Ferma nu a fost găsită.',
    });
    expect(body.type).toBe('https://agridrone.dev/problems/not-found');
  });

  it('scenariul ?mock=empty golește listele și întoarce 404 pe detalii', async () => {
    setMockScenarioOverride('empty');

    const farmsResponse = await fetch('http://api.test/api/v1/farms');
    const classesResponse = await fetch('http://api.test/api/v1/meta/classes');
    const detailResponse = await fetch(
      'http://api.test/api/v1/farms/11111111-1111-4111-8111-111111111111',
    );

    expect(await farmsResponse.json()).toEqual({ items: [], total: 0 });
    expect(await classesResponse.json()).toEqual([]);
    expect(detailResponse.status).toBe(404);
    expect(detailResponse.headers.get('content-type')).toContain('application/problem+json');
  });

  it('scenariul ?mock=error întoarce 500 problem+json', async () => {
    setMockScenarioOverride('error');

    const response = await fetch('http://api.test/api/v1/parcels');

    expect(response.status).toBe(500);
    expect(response.headers.get('content-type')).toContain('application/problem+json');
    const body = (await response.json()) as { title: string; detail: string };
    expect(body.title).toBe('Eroare simulată');
    expect(body.detail).toContain('?mock=error');
  });

  it('scenariul ?mock=slow întârzie răspunsul, dar datele rămân corecte', async () => {
    setMockSlowDelayMs(40);
    setMockScenarioOverride('slow');
    const startedAt = Date.now();

    const response = await fetch('http://api.test/api/v1/flights');
    const elapsedMs = Date.now() - startedAt;

    expect(response.status).toBe(200);
    const body = (await response.json()) as { items: unknown[]; total: number };
    expect(body.total).toBe(3);
    expect(elapsedMs).toBeGreaterThanOrEqual(30);
  });

  it('servește timeline-ul, detecțiile și tilejson-ul din fixtures pentru W08', async () => {
    const timelineResponse = await fetch(
      'http://api.test/api/v1/parcels/22222222-2222-4222-8222-222222222221/timeline',
    );
    expect(timelineResponse.status).toBe(200);
    const timeline = (await timelineResponse.json()) as {
      items: Array<{ flight: { id: string }; analysis: { id: string } | null }>;
    };
    expect(timeline.items).toHaveLength(3);
    expect(timeline.items[2]?.flight.id).toBe('33333333-3333-4333-8333-333333333333');

    const detectionsResponse = await fetch(
      'http://api.test/api/v1/analyses/66666666-6666-4666-8666-666666666663/detections.geojson?class=water',
    );
    expect(detectionsResponse.status).toBe(200);
    expect(detectionsResponse.headers.get('content-type')).toContain('application/geo+json');
    const detections = (await detectionsResponse.json()) as {
      features: Array<{ properties: { class_code: number } }>;
    };
    expect(detections.features.length).toBeGreaterThan(0);
    expect(detections.features.every((feature) => feature.properties.class_code === 3)).toBe(true);

    const tileJsonResponse = await fetch(
      'http://api.test/api/v1/orthomosaics/55555555-5555-4555-8555-555555555553/tilejson?layer=ortho',
    );
    expect(tileJsonResponse.status).toBe(200);
    const tileJson = (await tileJsonResponse.json()) as { tiles: string[] };
    expect(tileJson.tiles).toContain(
      '/api/v1/orthomosaics/55555555-5555-4555-8555-555555555553/tiles/{z}/{x}/{y}.png?layer=ortho',
    );

    const tileResponse = await fetch(
      'http://api.test/api/v1/orthomosaics/55555555-5555-4555-8555-555555555553/tiles/15/18850/11845.png?layer=ortho',
    );
    expect(tileResponse.status).toBe(200);
    expect(tileResponse.headers.get('content-type')).toBe('image/png');
  });

  it('servește statisticile parcelei și vremea fermei din fixtures pentru W09', async () => {
    const statsResponse = await fetch(
      'http://api.test/api/v1/parcels/22222222-2222-4222-8222-222222222221/stats',
    );
    expect(statsResponse.status).toBe(200);
    const stats = (await statsResponse.json()) as {
      items: Array<{
        flight_id: string;
        flight_type: string;
        water_pct: number | null;
        gap_pct: number | null;
      }>;
    };
    expect(stats.items).toHaveLength(3);
    expect(stats.items[2]).toMatchObject({
      flight_id: '33333333-3333-4333-8333-333333333333',
      flight_type: 'post_rain',
      water_pct: 8.4,
      gap_pct: 1.2,
    });

    const weatherResponse = await fetch(
      'http://api.test/api/v1/farms/11111111-1111-4111-8111-111111111111/weather',
    );
    expect(weatherResponse.status).toBe(200);
    const weather = (await weatherResponse.json()) as {
      items: Array<{ recorded_at: string; rainfall_mm: number }>;
    };
    expect(weather.items).toHaveLength(3);
    expect(weather.items.map((item) => item.rainfall_mm)).toEqual([3.4, 22.8, 14.6]);

    const filteredResponse = await fetch(
      'http://api.test/api/v1/farms/11111111-1111-4111-8111-111111111111/weather?from=2026-05-18T00:00:00Z&to=2026-05-21T00:00:00Z',
    );
    const filtered = (await filteredResponse.json()) as { items: unknown[] };
    expect(filtered.items).toHaveLength(1);
  });

  it('filtrează zborurile după parcelă și tip', async () => {
    const response = await fetch(
      'http://api.test/api/v1/flights?parcel_id=22222222-2222-4222-8222-222222222222',
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [], total: 0 });
  });
});
