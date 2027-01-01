import { chartHandlers } from './charts';
import { farmHandlers } from './farms';
import { flightHandlers } from './flights';
import { metaHandlers } from './meta';
import { parcelDetailHandlers } from './parcel-detail';
import { parcelHandlers } from './parcels';
import { tileHandlers } from './tiles';

export const coreHandlers = [
  ...metaHandlers,
  ...farmHandlers,
  ...parcelHandlers,
  ...flightHandlers,
];

// `tileHandlers`, `parcelDetailHandlers` și `chartHandlers` sunt marcate `TODO api-request`
// (endpoint-urile de tilejson/tile-uri, timeline/detecții și stats/weather nu sunt încă
// în src/api/openapi.json).
export const handlers = [
  ...coreHandlers,
  ...tileHandlers,
  ...parcelDetailHandlers,
  ...chartHandlers,
];
