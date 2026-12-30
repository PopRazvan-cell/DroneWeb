import { useEffect, useId, useRef } from 'react';
import type { RasterLayerSpecification, RasterSourceSpecification } from 'maplibre-gl';
import { useMapInstance } from './context';
import { resolveApiUrl, useTileJson } from './useTileJson';

export interface RasterLayerProps {
  tilejsonUrl: string;
  opacity?: number;
  visible?: boolean;
  id?: string;
  beforeId?: string;
}

function useStableLayerId(id: string | undefined, prefix: string): string {
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return id ?? `${prefix}-${generatedId}`;
}

export function RasterLayer({
  tilejsonUrl,
  opacity = 1,
  visible = true,
  id,
  beforeId,
}: RasterLayerProps) {
  const map = useMapInstance();
  const tileJsonQuery = useTileJson(tilejsonUrl);
  const tileJson = tileJsonQuery.data;
  const layerId = useStableLayerId(id, 'raster-layer');
  const sourceId = `${layerId}-source`;

  const opacityRef = useRef(opacity);

  useEffect(() => {
    opacityRef.current = opacity;
  }, [opacity]);

  useEffect(() => {
    if (!map || !tileJson || !visible) {
      return;
    }

    const source: RasterSourceSpecification = {
      type: 'raster',
      tiles: tileJson.tiles.map((tileUrl) => resolveApiUrl(tileUrl)),
      tileSize: 256,
      ...(tileJson.minzoom !== undefined ? { minzoom: tileJson.minzoom } : {}),
      ...(tileJson.maxzoom !== undefined ? { maxzoom: tileJson.maxzoom } : {}),
      ...(tileJson.bounds !== undefined ? { bounds: tileJson.bounds } : {}),
      ...(tileJson.attribution !== undefined ? { attribution: tileJson.attribution } : {}),
      ...(tileJson.scheme !== undefined ? { scheme: tileJson.scheme } : {}),
    };
    const layer: RasterLayerSpecification = {
      id: layerId,
      type: 'raster',
      source: sourceId,
      paint: {
        'raster-opacity': opacityRef.current,
        'raster-fade-duration': 0,
      },
    };

    if (!map.getSource(sourceId)) {
      map.addSource(sourceId, source);
    }
    if (!map.getLayer(layerId)) {
      map.addLayer(layer, beforeId);
    }

    return () => {
      try {
        if (map.getLayer(layerId)) {
          map.removeLayer(layerId);
        }
        if (map.getSource(sourceId)) {
          map.removeSource(sourceId);
        }
      } catch {
        // Harta poate fi deja distrusă la demontarea părintelui.
      }
    };
  }, [map, sourceId, layerId, visible, tileJson, beforeId]);

  useEffect(() => {
    if (!map || !visible || !tileJson) {
      return;
    }

    try {
      if (map.getLayer(layerId)) {
        map.setPaintProperty(layerId, 'raster-opacity', opacity);
      }
    } catch {
      // Stratul poate fi eliminat în același ciclu de commit.
    }
  }, [map, layerId, opacity, visible, tileJson]);

  return null;
}
