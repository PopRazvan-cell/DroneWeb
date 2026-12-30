// TODO api-request: endpoint-urile de tilejson și tile-uri raster nu există încă în openapi.json (H4).
import { http, HttpResponse } from 'msw';
import blankTileDataUrl from '../fixtures/tiles/blank.png?inline';
import orthoTile11844 from '../fixtures/tiles/ortho/15/18850/11844.png?inline';
import orthoTile11845 from '../fixtures/tiles/ortho/15/18850/11845.png?inline';
import waterTile11844 from '../fixtures/tiles/water/15/18850/11844.png?inline';
import waterTile11845 from '../fixtures/tiles/water/15/18850/11845.png?inline';
import orthoTileJson from '../fixtures/ortho-tilejson.json';
import waterTileJson from '../fixtures/water-tilejson.json';

const TILE_DATA: Record<string, Record<string, string>> = {
  ortho: {
    '15/18850/11844': orthoTile11844,
    '15/18850/11845': orthoTile11845,
  },
  water: {
    '15/18850/11844': waterTile11844,
    '15/18850/11845': waterTile11845,
  },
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

export const tileHandlers = [
  http.get('*/api/v1/dev/orthomosaics/:orthoId/tilejson', ({ request }) => {
    const layer = new URL(request.url).searchParams.get('layer');
    return HttpResponse.json(layer === 'water' ? waterTileJson : orthoTileJson);
  }),
  http.get<{ layer: string; z: string; x: string; filename: string }>(
    '*/api/v1/dev/tiles/:layer/:z/:x/:filename',
    ({ params }) => {
      const y = params.filename.replace(/\.png$/i, '');
      const key = `${params.z}/${params.x}/${y}`;
      const dataUrl = TILE_DATA[params.layer]?.[key] ?? blankTileDataUrl;
      return pngResponse(dataUrl);
    },
  ),
];
