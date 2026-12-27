import type { CropOut, FarmOut, FlightOut, ParcelOut } from './fixtures';
import { cropsFixture, farmsFixture, flightsFixture, parcelsFixture } from './fixtures';

export interface MockDatabase {
  farms: FarmOut[];
  parcels: ParcelOut[];
  flights: FlightOut[];
  crops: CropOut[];
}

function createDatabase(): MockDatabase {
  return {
    farms: structuredClone(farmsFixture.items),
    parcels: structuredClone(parcelsFixture.items),
    flights: structuredClone(flightsFixture.items),
    crops: structuredClone(cropsFixture),
  };
}

export const mockDb: MockDatabase = createDatabase();

export function resetMockDb(): void {
  const fresh = createDatabase();
  mockDb.farms.splice(0, mockDb.farms.length, ...fresh.farms);
  mockDb.parcels.splice(0, mockDb.parcels.length, ...fresh.parcels);
  mockDb.flights.splice(0, mockDb.flights.length, ...fresh.flights);
  mockDb.crops.splice(0, mockDb.crops.length, ...fresh.crops);
}
