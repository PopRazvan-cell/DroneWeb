import { http, HttpResponse } from 'msw';
import { mockDb } from '../db';
import type { CropOut, PageParcelOut, ParcelOut } from '../fixtures';
import { respondWithScenario } from '../scenario';
import { notFoundResponse, paginate } from './utils';

export const parcelHandlers = [
  http.get('*/api/v1/parcels', ({ request }) =>
    respondWithScenario({
      normal: () => {
        const url = new URL(request.url);
        const farmId = url.searchParams.get('farm_id');
        const parcels = farmId
          ? mockDb.parcels.filter((parcel) => parcel.farm_id === farmId)
          : mockDb.parcels;
        return HttpResponse.json<PageParcelOut>(paginate(parcels, url));
      },
      empty: () => HttpResponse.json<PageParcelOut>({ items: [], total: 0 }),
    }),
  ),
  http.get<{ parcel_id: string }>('*/api/v1/parcels/:parcel_id', ({ params }) =>
    respondWithScenario({
      normal: () => {
        const parcel = mockDb.parcels.find((item) => item.id === params.parcel_id);
        return parcel
          ? HttpResponse.json<ParcelOut>(parcel)
          : notFoundResponse('Parcela nu a fost găsită.');
      },
    }),
  ),
  http.get<{ parcel_id: string }>('*/api/v1/parcels/:parcel_id/crops', ({ params }) =>
    respondWithScenario({
      normal: () => {
        const parcel = mockDb.parcels.find((item) => item.id === params.parcel_id);
        if (!parcel) {
          return notFoundResponse('Parcela nu a fost găsită.');
        }
        const crops = mockDb.crops.filter((crop) => crop.parcel_id === params.parcel_id);
        return HttpResponse.json<CropOut[]>(crops);
      },
      empty: () => HttpResponse.json<CropOut[]>([]),
    }),
  ),
];
