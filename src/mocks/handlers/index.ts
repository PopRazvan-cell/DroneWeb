import { farmHandlers } from './farms';
import { flightHandlers } from './flights';
import { metaHandlers } from './meta';
import { parcelHandlers } from './parcels';
import { tileHandlers } from './tiles';

export const coreHandlers = [
  ...metaHandlers,
  ...farmHandlers,
  ...parcelHandlers,
  ...flightHandlers,
];

// `tileHandlers` sunt marcate `TODO api-request` (endpoint-urile de tilejson/tile-uri
// nu sunt încă în src/api/openapi.json).
export const handlers = [...coreHandlers, ...tileHandlers];
