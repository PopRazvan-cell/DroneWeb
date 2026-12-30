// TODO api-request: endpoint-urile de timeline, detections și tilejson/tile-uri nu există încă
// în openapi.json (H4). Până la livrare sunt simulate aici din fixtures.
import { http, HttpResponse } from 'msw';
import classesFixture from '../fixtures/classes.json';
import detectionsJson from '../fixtures/detections.json';
import orthoTileJson from '../fixtures/ortho-tilejson.json';
import timelineJson from '../fixtures/parcel-timeline.json';
import blankTileDataUrl from '../fixtures/tiles/blank.png?inline';
import orthoTile11844 from '../fixtures/tiles/ortho/15/18850/11844.png?inline';
import orthoTile11845 from '../fixtures/tiles/ortho/15/18850/11845.png?inline';
import waterTile11844 from '../fixtures/tiles/water/15/18850/11844.png?inline';
import waterTile11845 from '../fixtures/tiles/water/15/18850/11845.png?inline';
import waterTileJson from '../fixtures/water-tilejson.json';
import { problemJsonResponse, respondWithScenario } from '../scenario';
import type {
  DetectionCollection,
  ParcelTimelineItem,
  ParcelTimelineResponse,
} from '@/features/parcel-detail/types';

interface TimelineFixtureEntry {
  parcel_id: string;
  items: ParcelTimelineItem[];
}

const timelineFixtures = timelineJson as unknown as TimelineFixtureEntry[];
const detectionsByAnalysis = detectionsJson as unknown as Record<string, DetectionCollection>;

const ORTHO_LAYERS = new Set(['ortho', 'dsm', 'mask', 'prob_water']);

const ORTHO_TILE_DATA: Record<string, string> = {
  '15/18850/11844': orthoTile11844,
  '15/18850/11845': orthoTile11845,
};

const WATER_TILE_DATA: Record<string, string> = {
  '15/18850/11844': waterTile11844,
  '15/18850/11845': waterTile11845,
};

const TILE_DATA: Record<string, Record<string, string>> = {
  ortho: ORTHO_TILE_DATA,
  dsm: ORTHO_TILE_DATA,
  mask: WATER_TILE_DATA,
  prob_water: WATER_TILE_DATA,
};

function pngResponse(dataUrl: string): Response {
  const base64 = dataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));

  return new HttpResponse(bytes, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'no-store',
    },
  });
}

export const parcelDetailHandlers = [
  http.get<{ parcel_id: string }>('*/api/v1/parcels/:parcel_id/timeline', ({ params }) =>
    respondWithScenario({
      normal: () => {
        const fixture = timelineFixtures.find((entry) => entry.parcel_id === params.parcel_id);
        return HttpResponse.json<ParcelTimelineResponse>(
          fixture ?? { parcel_id: params.parcel_id, items: [] },
        );
      },
      empty: () =>
        HttpResponse.json<ParcelTimelineResponse>({ parcel_id: params.parcel_id, items: [] }),
    }),
  ),
  http.get<{ analysis_id: string }>(
    '*/api/v1/analyses/:analysis_id/detections.geojson',
    ({ request, params }) =>
      respondWithScenario({
        normal: () => {
          const collection = detectionsByAnalysis[params.analysis_id];
          if (!collection) {
            return problemJsonResponse(
              404,
              'Not Found',
              'Analiza nu a fost găsită.',
              'https://agridrone.dev/problems/not-found',
            );
          }

          const classParam = new URL(request.url).searchParams.get('class');
          let features = collection.features;
          if (classParam) {
            const classInfo = (classesFixture as Array<{ code: number; class_name: string }>).find(
              (entry) => entry.class_name === classParam || String(entry.code) === classParam,
            );
            features = classInfo
              ? collection.features.filter(
                  (feature) => feature.properties?.class_code === classInfo.code,
                )
              : [];
          }

          return HttpResponse.json(
            { ...collection, features },
            { headers: { 'Content-Type': 'application/geo+json' } },
          );
        },
        empty: () =>
          HttpResponse.json<DetectionCollection>(
            { type: 'FeatureCollection', features: [] },
            { headers: { 'Content-Type': 'application/geo+json' } },
          ),
      }),
  ),
  http.get<{ ortho_id: string }>(
    '*/api/v1/orthomosaics/:ortho_id/tilejson',
    ({ request, params }) => {
      const requestedLayer = new URL(request.url).searchParams.get('layer') ?? 'ortho';
      if (!ORTHO_LAYERS.has(requestedLayer)) {
        return problemJsonResponse(
          400,
          'Cerere invalidă',
          `Stratul „${requestedLayer}” nu este suportat.`,
          'https://agridrone.dev/problems/bad-request',
        );
      }

      const base =
        requestedLayer === 'mask' || requestedLayer === 'prob_water'
          ? waterTileJson
          : orthoTileJson;
      return HttpResponse.json({
        ...base,
        name: `${base.name} — ${requestedLayer}`,
        tiles: [
          `/api/v1/orthomosaics/${params.ortho_id}/tiles/{z}/{x}/{y}.png?layer=${requestedLayer}`,
        ],
      });
    },
  ),
  http.get<{ ortho_id: string; z: string; x: string; filename: string }>(
    '*/api/v1/orthomosaics/:ortho_id/tiles/:z/:x/:filename',
    ({ request, params }) => {
      const layer = new URL(request.url).searchParams.get('layer') ?? 'ortho';
      const y = params.filename.replace(/\.png$/i, '');
      const key = `${params.z}/${params.x}/${y}`;
      const dataUrl = TILE_DATA[layer]?.[key] ?? blankTileDataUrl;
      return pngResponse(dataUrl);
    },
  ),
];
