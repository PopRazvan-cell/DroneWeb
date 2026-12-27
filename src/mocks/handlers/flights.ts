import { http, HttpResponse } from 'msw';
import { mockDb } from '../db';
import type { CaptureSummaryOut, FlightOut, PageFlightOut } from '../fixtures';
import { captureSummaryFixture } from '../fixtures';
import { respondWithScenario } from '../scenario';
import { notFoundResponse, paginate } from './utils';

export const flightHandlers = [
  http.get('*/api/v1/flights', ({ request }) =>
    respondWithScenario({
      normal: () => {
        const url = new URL(request.url);
        const parcelId = url.searchParams.get('parcel_id');
        const type = url.searchParams.get('type');
        const flights = mockDb.flights.filter((flight) => {
          const matchesParcel = parcelId === null || flight.parcel_id === parcelId;
          const matchesType = type === null || flight.type === type;
          return matchesParcel && matchesType;
        });
        return HttpResponse.json<PageFlightOut>(paginate(flights, url));
      },
      empty: () => HttpResponse.json<PageFlightOut>({ items: [], total: 0 }),
    }),
  ),
  http.get<{ flight_id: string }>('*/api/v1/flights/:flight_id', ({ params }) =>
    respondWithScenario({
      normal: () => {
        const flight = mockDb.flights.find((item) => item.id === params.flight_id);
        return flight
          ? HttpResponse.json<FlightOut>(flight)
          : notFoundResponse('Zborul nu a fost găsit.');
      },
    }),
  ),
  http.get<{ flight_id: string }>('*/api/v1/flights/:flight_id/capture-summary', ({ params }) =>
    respondWithScenario({
      normal: () => {
        const flight = mockDb.flights.find((item) => item.id === params.flight_id);
        return flight
          ? HttpResponse.json<CaptureSummaryOut>(captureSummaryFixture)
          : notFoundResponse('Zborul nu a fost găsit.');
      },
    }),
  ),
];
