import { http, HttpResponse } from 'msw';
import type { ClassInfo, HealthResponse } from '../fixtures';
import { classesFixture, healthFixture } from '../fixtures';
import { respondWithScenario } from '../scenario';

export const metaHandlers = [
  http.get('*/api/v1/meta/classes', () =>
    respondWithScenario({
      normal: () => HttpResponse.json<ClassInfo[]>(classesFixture),
      empty: () => HttpResponse.json<ClassInfo[]>([]),
    }),
  ),
  http.get('*/api/v1/healthz', () =>
    respondWithScenario({
      normal: () => HttpResponse.json<HealthResponse>(healthFixture),
      empty: () => HttpResponse.json<HealthResponse>(healthFixture),
    }),
  ),
];
