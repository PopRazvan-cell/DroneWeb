import { Box } from '@mantine/core';
import { useCallback } from 'react';
import type { FeatureCollection, Geometry } from 'geojson';
import type { Map as MaplibreMap } from 'maplibre-gl';
import { ClassLegend } from '@/components/ClassLegend';
import { PageHeader } from '@/components/PageHeader';
import { classPaint, GeoJsonLayer, MapView, RasterLayer } from '@/components/map';
import { i18n } from '@/lib/i18n';
import { useClasses } from '@/lib/useClasses';
import parcelsFixture from '@/mocks/fixtures/parcels.json';

const ORTHO_TILEJSON_URL = '/api/v1/dev/orthomosaics/demo/tilejson?layer=ortho';
const WATER_TILEJSON_URL = '/api/v1/dev/orthomosaics/demo/tilejson?layer=water';

const parcelsGeoJson: FeatureCollection = {
  type: 'FeatureCollection',
  features: parcelsFixture.items.map((parcel) => ({
    type: 'Feature',
    properties: { id: parcel.id, name: parcel.name },
    geometry: parcel.geom as unknown as Geometry,
  })),
};

const waterDetectionGeoJson: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { class_code: 3 },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [27.1013, 44.5503],
            [27.1027, 44.5503],
            [27.1027, 44.5512],
            [27.1013, 44.5512],
            [27.1013, 44.5503],
          ],
        ],
      },
    },
  ],
};

declare global {
  interface Window {
    __agridroneDevMap?: MaplibreMap;
  }
}

export function DevMapPage() {
  const classesQuery = useClasses();
  const classes = classesQuery.data;

  const handleMapLoad = useCallback((map: MaplibreMap) => {
    window.__agridroneDevMap = map;
  }, []);

  return (
    <Box>
      <PageHeader title={i18n.pages.devMap.title} description={i18n.pages.devMap.description} />
      <Box
        pos="relative"
        h="calc(100vh - 220px)"
        mih={420}
        style={{
          overflow: 'hidden',
          borderRadius: 'var(--mantine-radius-md)',
          border: '1px solid var(--mantine-color-gray-3)',
        }}
      >
        <MapView
          baseStyle={import.meta.env.VITE_USE_MOCKS === 'true' ? 'none' : 'osm'}
          fitBounds={parcelsGeoJson}
          fitBoundsPadding={40}
          fitBoundsMaxZoom={18}
          onLoad={handleMapLoad}
        >
          <RasterLayer id="dev-ortho" tilejsonUrl={ORTHO_TILEJSON_URL} />
          <RasterLayer id="dev-water" tilejsonUrl={WATER_TILEJSON_URL} opacity={0.9} />
          {classes ? (
            <GeoJsonLayer
              id="dev-water-detection"
              data={waterDetectionGeoJson}
              paint={{
                'fill-color': classPaint(classes),
                'fill-opacity': 0.5,
              }}
            />
          ) : null}
          <GeoJsonLayer
            id="dev-parcel-outline"
            data={parcelsGeoJson}
            layerType="line"
            paint={{ 'line-color': '#ffffff', 'line-width': 2 }}
          />
        </MapView>
        <Box pos="absolute" top={12} right={12} style={{ zIndex: 2, maxWidth: 220 }}>
          <ClassLegend visibleCodes={[3, 4]} />
        </Box>
      </Box>
    </Box>
  );
}

export const Component = DevMapPage;
