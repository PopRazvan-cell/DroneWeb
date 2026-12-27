import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { resetMockDb } from './db';
import { handlers } from './handlers';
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

describe('handlerele MSW', () => {
  it('fiecare cale și metodă de handler există în openapi.json', () => {
    const missing: string[] = [];

    for (const handler of handlers) {
      const info = getHandlerInfo(handler);
      const method = typeof info.method === 'string' ? info.method.toLowerCase() : null;
      const normalizedPath = normalizeHandlerPath(info.path);

      if (!method || !normalizedPath || !openapi.paths[normalizedPath]?.[method]) {
        missing.push(`${String(info.method)} ${String(info.path)}`);
      }
    }

    expect(missing).toEqual([]);
  });

  it('nu are handlere TODO api-request în acest pas', () => {
    const handlerDir = path.resolve(process.cwd(), 'src/mocks/handlers');
    const files = ['farms.ts', 'flights.ts', 'meta.ts', 'parcels.ts'];
    const todoHandlers = files.filter((file) =>
      readFileSync(path.join(handlerDir, file), 'utf8').includes('TODO api-request'),
    );

    expect(todoHandlers).toEqual([]);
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

  it('filtrează zborurile după parcelă și tip', async () => {
    const response = await fetch(
      'http://api.test/api/v1/flights?parcel_id=22222222-2222-4222-8222-222222222222',
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [], total: 0 });
  });
});
