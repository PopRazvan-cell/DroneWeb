import type { components } from '@/api/schema';
import captureSummaryJson from './capture-summary.json';
import classesJson from './classes.json';
import cropsJson from './crops.json';
import farmsJson from './farms.json';
import flightsJson from './flights.json';
import healthJson from './health.json';
import parcelsJson from './parcels.json';

export type ClassInfo = components['schemas']['ClassInfo'];
export type HealthResponse = components['schemas']['HealthResponse'];
export type FarmOut = components['schemas']['FarmOut'];
export type ParcelOut = components['schemas']['ParcelOut'];
export type FlightOut = components['schemas']['FlightOut'];
export type CropOut = components['schemas']['CropOut'];
export type CaptureSummaryOut = components['schemas']['CaptureSummaryOut'];
export type PageFarmOut = components['schemas']['Page_FarmOut_'];
export type PageParcelOut = components['schemas']['Page_ParcelOut_'];
export type PageFlightOut = components['schemas']['Page_FlightOut_'];

// Fixture-urile JSON sunt validate contra schemelor OpenAPI în fixtures.test.ts.
export const classesFixture = classesJson as ClassInfo[];
export const healthFixture = healthJson as HealthResponse;
export const farmsFixture = farmsJson as PageFarmOut;
export const parcelsFixture = parcelsJson as PageParcelOut;
export const flightsFixture = flightsJson as PageFlightOut;
export const cropsFixture = cropsJson as CropOut[];
export const captureSummaryFixture = captureSummaryJson as CaptureSummaryOut;
