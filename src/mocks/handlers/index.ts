import { farmHandlers } from './farms';
import { flightHandlers } from './flights';
import { metaHandlers } from './meta';
import { parcelHandlers } from './parcels';

// Handlerele pentru `missions` și tile-uri se adaugă când endpoint-urile lor apar în
// src/api/openapi.json (sau marcate `// TODO api-request #<n>`, cu issue deschis în agridrone-api).
export const handlers = [...metaHandlers, ...farmHandlers, ...parcelHandlers, ...flightHandlers];
