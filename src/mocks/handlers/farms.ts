import { http, HttpResponse } from 'msw';
import { mockDb } from '../db';
import type { FarmOut, PageFarmOut } from '../fixtures';
import { respondWithScenario } from '../scenario';
import { notFoundResponse, paginate } from './utils';

export const farmHandlers = [
  http.get('*/api/v1/farms', ({ request }) =>
    respondWithScenario({
      normal: () => HttpResponse.json<PageFarmOut>(paginate(mockDb.farms, new URL(request.url))),
      empty: () => HttpResponse.json<PageFarmOut>({ items: [], total: 0 }),
    }),
  ),
  http.get<{ farm_id: string }>('*/api/v1/farms/:farm_id', ({ params }) =>
    respondWithScenario({
      normal: () => {
        const farm = mockDb.farms.find((item) => item.id === params.farm_id);
        return farm
          ? HttpResponse.json<FarmOut>(farm)
          : notFoundResponse('Ferma nu a fost găsită.');
      },
    }),
  ),
];
