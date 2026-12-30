import { useEffect, useId, useRef } from 'react';
import type { GeoJSON as GeoJSONData } from 'geojson';
import type { AddLayerObject, MapGeoJSONFeature, MapLayerMouseEvent } from 'maplibre-gl';
import { useMapInstance } from './context';

export type GeoJsonLayerKind = 'fill' | 'line' | 'circle';

export interface GeoJsonLayerProps {
  data: GeoJSONData;
  paint?: Record<string, unknown>;
  visible?: boolean;
  layerType?: GeoJsonLayerKind;
  id?: string;
  beforeId?: string;
  onClick?: (feature: MapGeoJSONFeature) => void;
}

interface GeoJsonSourceLike {
  setData?: (data: GeoJSONData) => void;
}

function useStableLayerId(id: string | undefined, prefix: string): string {
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return id ?? `${prefix}-${generatedId}`;
}

export function GeoJsonLayer({
  data,
  paint = {},
  visible = true,
  layerType = 'fill',
  id,
  beforeId,
  onClick,
}: GeoJsonLayerProps) {
  const map = useMapInstance();
  const layerId = useStableLayerId(id, 'geojson-layer');
  const sourceId = `${layerId}-source`;

  const dataRef = useRef(data);
  const paintRef = useRef(paint);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    paintRef.current = paint;
  }, [paint]);

  useEffect(() => {
    if (!map || !visible) {
      return;
    }

    if (!map.getSource(sourceId)) {
      // GeoJSON-ul (EPSG:4326) merge direct în MapLibre, fără transformări.
      map.addSource(sourceId, {
        type: 'geojson',
        data: dataRef.current,
      });
    }
    if (!map.getLayer(layerId)) {
      map.addLayer(
        {
          id: layerId,
          type: layerType,
          source: sourceId,
          paint: paintRef.current,
        } as unknown as AddLayerObject,
        beforeId,
      );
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
  }, [map, sourceId, layerId, visible, layerType, beforeId]);

  useEffect(() => {
    if (!map || !visible) {
      return;
    }

    const source = map.getSource(sourceId) as GeoJsonSourceLike | undefined;
    if (source?.setData) {
      source.setData(data);
    }
  }, [map, sourceId, data, visible]);

  useEffect(() => {
    if (!map || !visible) {
      return;
    }

    try {
      if (!map.getLayer(layerId)) {
        return;
      }
      const setPaint = map.setPaintProperty.bind(map) as (
        layerId: string,
        property: string,
        value: unknown,
      ) => void;
      for (const [property, value] of Object.entries(paint)) {
        setPaint(layerId, property, value);
      }
    } catch {
      // Stratul poate fi eliminat în același ciclu de commit.
    }
  }, [map, layerId, paint, visible]);

  useEffect(() => {
    if (!map || !visible || !onClick) {
      return;
    }

    const handleClick = (event: MapLayerMouseEvent): void => {
      const feature = event.features?.[0];
      if (feature) {
        onClick(feature);
      }
    };

    try {
      if (!map.getLayer(layerId)) {
        return;
      }
      map.on('click', layerId, handleClick);
    } catch {
      return;
    }

    return () => {
      try {
        map.off('click', layerId, handleClick);
      } catch {
        // Harta poate fi deja distrusă la demontare.
      }
    };
  }, [map, layerId, visible, onClick]);

  return null;
}
