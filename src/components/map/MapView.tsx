import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { GeoJSON as GeoJSONData } from 'geojson';
import type { Map as MaplibreMap, StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { i18n } from '@/lib/i18n';
import { MapContext } from './context';
import { getGeoJsonBounds } from './geojsonBounds';

export type BaseMapStyle = 'osm' | 'none' | StyleSpecification | string;

export type FitBoundsGeometry = GeoJSONData | [number, number, number, number];

export interface MapViewProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  baseStyle?: BaseMapStyle;
  center?: [number, number];
  zoom?: number;
  fitBounds?: FitBoundsGeometry | null;
  fitBoundsPadding?: number;
  fitBoundsMaxZoom?: number;
  onLoad?: (map: MaplibreMap) => void;
  ariaLabel?: string;
}

const DEFAULT_CENTER: [number, number] = [27.1, 44.55];
const DEFAULT_ZOOM = 7;
const DEFAULT_FIT_PADDING = 32;
const DEFAULT_FIT_MAX_ZOOM = 18;

const OSM_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm-base',
      type: 'raster',
      source: 'osm',
    },
  ],
};

const EMPTY_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: {
        'background-color': '#e9ecef',
      },
    },
  ],
};

export function resolveBaseStyle(baseStyle: BaseMapStyle): StyleSpecification | string {
  if (baseStyle === 'osm') {
    return OSM_STYLE;
  }
  if (baseStyle === 'none') {
    return EMPTY_STYLE;
  }
  return baseStyle;
}

export function MapView({
  children,
  className,
  style,
  baseStyle = 'osm',
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  fitBounds = null,
  fitBoundsPadding = DEFAULT_FIT_PADDING,
  fitBoundsMaxZoom = DEFAULT_FIT_MAX_ZOOM,
  onLoad,
  ariaLabel = i18n.map.regionLabel,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onLoadRef = useRef(onLoad);

  const [map, setMap] = useState<MaplibreMap | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);

  useEffect(() => {
    onLoadRef.current = onLoad;
  }, [onLoad]);

  useEffect(() => {
    let cancelled = false;
    let createdMap: MaplibreMap | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const initialize = async (): Promise<void> => {
      try {
        const maplibre = await import('maplibre-gl');
        if (cancelled || !containerRef.current) {
          return;
        }

        // `?v=2` evită cache-ul browserului pentru worker-ul servit anterior cu MIME greșit
        // (înainte de fixul din nginx.conf: application/javascript mjs).
        maplibre.setWorkerUrl(`${maplibreWorkerUrl}?v=2`);

        createdMap = new maplibre.Map({
          container: containerRef.current,
          style: resolveBaseStyle(baseStyle),
          center,
          zoom,
          attributionControl: { compact: true },
        });

        createdMap.addControl(
          new maplibre.ScaleControl({ unit: 'metric', maxWidth: 100 }),
          'bottom-left',
        );

        const handleLoad = (): void => {
          if (cancelled || !createdMap) {
            return;
          }
          setMap(createdMap);
          onLoadRef.current?.(createdMap);
        };

        if (createdMap.loaded()) {
          handleLoad();
        } else {
          createdMap.on('load', handleLoad);
        }

        if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
          resizeObserver = new ResizeObserver(() => {
            createdMap?.resize();
          });
          resizeObserver.observe(containerRef.current);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error);
        }
      }
    };

    void initialize();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      resizeObserver = null;
      if (createdMap) {
        createdMap.remove();
        createdMap = null;
      }
      setMap(null);
    };
    // Harta se creează o singură dată la montare; configurația de bază se schimbă rar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!map || !fitBounds) {
      return;
    }

    const bounds = getGeoJsonBounds(fitBounds);
    if (!bounds) {
      return;
    }

    map.fitBounds(bounds, {
      padding: fitBoundsPadding,
      maxZoom: fitBoundsMaxZoom,
      duration: 0,
    });
  }, [map, fitBounds, fitBoundsPadding, fitBoundsMaxZoom]);

  if (loadError) {
    return (
      <div className={className} style={style} role="alert">
        {i18n.map.loadError}
      </div>
    );
  }

  return (
    <MapContext.Provider value={map}>
      <div
        ref={containerRef}
        className={className}
        data-testid="map-view"
        data-map-ready={map ? 'true' : 'false'}
        role="region"
        aria-label={ariaLabel}
        style={{ position: 'relative', width: '100%', height: '100%', minHeight: 240, ...style }}
      />
      {children}
    </MapContext.Provider>
  );
}
