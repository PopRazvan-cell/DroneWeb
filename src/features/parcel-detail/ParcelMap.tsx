import { Loader, Paper, Stack, Text } from '@mantine/core';
import { useCallback, useState } from 'react';
import type { Feature, FeatureCollection, GeoJSON as GeoJSONData, Geometry } from 'geojson';
import type { Map as MaplibreMap, MapGeoJSONFeature } from 'maplibre-gl';
import { getErrorDisplay } from '@/components/ErrorState';
import { classPaint, MapView, RasterLayer } from '@/components/map';
import { i18n } from '@/lib/i18n';
import { DetectionPopup } from './DetectionPopup';
import { LayerToggle } from './LayerToggle';
import type { ParcelLayerId } from './layers';
import type {
  ClassInfo,
  DetectionCollection,
  DetectionProperties,
  ParcelOut,
  ParcelTimelineItem,
  SelectedDetection,
} from './types';
import { useAnalysisDetections } from './useParcelDetail';

const DETECTION_LAYERS: ReadonlyArray<{
  id: ParcelLayerId;
  className: string;
  label: string;
}> = [
  { id: 'water', className: 'water', label: i18n.parcelDetail.layers.water },
  { id: 'wet_soil', className: 'wet_soil', label: i18n.parcelDetail.layers.wetSoil },
  { id: 'gap', className: 'gap', label: i18n.parcelDetail.layers.gap },
  { id: 'weed', className: 'weed', label: i18n.parcelDetail.layers.weed },
];

function tileJsonUrl(orthoId: string, layer: 'ortho' | 'dsm'): string {
  return `/api/v1/orthomosaics/${encodeURIComponent(orthoId)}/tilejson?layer=${layer}`;
}

function filterDetectionFeatures(
  detections: DetectionCollection | undefined,
  classCode: number,
): DetectionCollection {
  return {
    type: 'FeatureCollection',
    features: (detections?.features ?? []).filter(
      (feature) => feature.properties?.class_code === classCode,
    ),
  };
}

export interface ParcelMapProps {
  parcel: ParcelOut;
  flight: ParcelTimelineItem;
  classes: readonly ClassInfo[];
  visibleLayers: readonly ParcelLayerId[];
  opacities: Record<ParcelLayerId, number>;
  onLayerVisibleChange: (layerId: ParcelLayerId, visible: boolean) => void;
  onLayerOpacityChange: (layerId: ParcelLayerId, opacity: number) => void;
  onMapLoad?: (map: MaplibreMap) => void;
}

export function ParcelMap({
  parcel,
  flight,
  classes,
  visibleLayers,
  opacities,
  onLayerVisibleChange,
  onLayerOpacityChange,
  onMapLoad,
}: ParcelMapProps) {
  const analysisId = flight.analysis?.id ?? null;
  const detectionsQuery = useAnalysisDetections(analysisId);
  const [selectedDetection, setSelectedDetection] = useState<SelectedDetection | null>(null);
  const visibleSet = new Set(visibleLayers);

  const handleDetectionClick = useCallback(
    (feature: MapGeoJSONFeature) => {
      const properties = feature.properties as DetectionProperties | null;
      const classCode = Number(properties?.class_code);
      const areaM2 = Number(properties?.area_m2);
      const confidence = Number(properties?.confidence);

      if (
        !analysisId ||
        !Number.isFinite(classCode) ||
        !Number.isFinite(areaM2) ||
        !Number.isFinite(confidence)
      ) {
        return;
      }

      setSelectedDetection({ analysisId, classCode, areaM2, confidence });
    },
    [analysisId],
  );

  const handleCloseDetection = useCallback(() => {
    setSelectedDetection(null);
  }, []);

  const parcelFeature: Feature<Geometry, Record<string, never>> = {
    type: 'Feature',
    properties: {},
    geometry: parcel.geom as unknown as Geometry,
  };
  const parcelCollection: FeatureCollection<Geometry, Record<string, never>> = {
    type: 'FeatureCollection',
    features: [parcelFeature],
  };

  const classByName = new Map(classes.map((classInfo) => [classInfo.class_name, classInfo]));
  const activeDetection = selectedDetection?.analysisId === analysisId ? selectedDetection : null;
  const activeDetectionClassName = activeDetection
    ? (classes.find((classInfo) => classInfo.code === activeDetection.classCode)?.class_name ??
      i18n.farmMap.noValue)
    : i18n.farmMap.noValue;

  return (
    <MapView
      baseStyle={import.meta.env.VITE_USE_MOCKS === 'true' ? 'none' : 'osm'}
      fitBounds={parcel.geom as unknown as GeoJSONData}
      fitBoundsPadding={40}
      fitBoundsMaxZoom={18}
      onLoad={onMapLoad}
      ariaLabel={i18n.parcelDetail.map.regionLabel}
    >
      {flight.orthomosaic_id ? (
        <RasterLayer id="parcel-ortho" tilejsonUrl={tileJsonUrl(flight.orthomosaic_id, 'ortho')} />
      ) : null}

      <Paper
        component="aside"
        aria-label={i18n.parcelDetail.layers.title}
        data-testid="parcel-layers-panel"
        p="sm"
        withBorder
        radius="md"
        shadow="sm"
        style={{
          position: 'absolute',
          top: 12,
          right: 12,
          zIndex: 3,
          width: 'min(290px, calc(100% - 24px))',
          maxHeight: 'calc(100% - 24px)',
          overflowY: 'auto',
        }}
      >
        <Stack gap="sm">
          <Text fw={600} size="sm">
            {i18n.parcelDetail.layers.title}
          </Text>

          {!flight.analysis ? (
            <Text size="xs" c="dimmed">
              {i18n.parcelDetail.layers.noAnalysis}
            </Text>
          ) : null}

          {analysisId && detectionsQuery.isPending ? (
            <Text size="xs" c="dimmed" data-testid="detections-loading">
              {i18n.parcelDetail.map.detectionsLoading}
            </Text>
          ) : null}

          {flight.analysis
            ? DETECTION_LAYERS.map((definition) => {
                const classInfo = classByName.get(definition.className);
                if (!classInfo) {
                  return null;
                }

                const data = filterDetectionFeatures(detectionsQuery.data, classInfo.code);
                return (
                  <LayerToggle
                    key={definition.id}
                    id={`parcel-layer-${definition.id}`}
                    label={definition.label}
                    visible={visibleSet.has(definition.id)}
                    opacity={opacities[definition.id]}
                    onVisibleChange={(visible) => onLayerVisibleChange(definition.id, visible)}
                    onOpacityChange={(opacity) => onLayerOpacityChange(definition.id, opacity)}
                    color={classInfo.color}
                    mapLayer={{
                      kind: 'geojson',
                      data,
                      paint: { 'fill-color': classPaint(classes) },
                      onClick: handleDetectionClick,
                    }}
                  />
                );
              })
            : null}

          {flight.orthomosaic_id ? (
            <LayerToggle
              id="parcel-layer-dsm"
              label={i18n.parcelDetail.layers.dsm}
              visible={visibleSet.has('dsm')}
              opacity={opacities.dsm}
              onVisibleChange={(visible) => onLayerVisibleChange('dsm', visible)}
              onOpacityChange={(opacity) => onLayerOpacityChange('dsm', opacity)}
              mapLayer={{
                kind: 'raster',
                tilejsonUrl: tileJsonUrl(flight.orthomosaic_id, 'dsm'),
              }}
            />
          ) : null}

          <LayerToggle
            id="parcel-layer-outline"
            label={i18n.parcelDetail.layers.outline}
            visible={visibleSet.has('outline')}
            opacity={opacities.outline}
            onVisibleChange={(visible) => onLayerVisibleChange('outline', visible)}
            onOpacityChange={(opacity) => onLayerOpacityChange('outline', opacity)}
            mapLayer={{
              kind: 'geojson',
              layerType: 'line',
              data: parcelCollection,
              paint: { 'line-color': '#ffffff', 'line-width': 2 },
            }}
          />

          {detectionsQuery.error ? (
            <Text size="xs" c="red">
              {getErrorDisplay(detectionsQuery.error).detail}
            </Text>
          ) : null}
          {detectionsQuery.isFetching && !detectionsQuery.isPending ? (
            <Loader size="xs" aria-label={i18n.common.loading} />
          ) : null}
        </Stack>
      </Paper>

      {activeDetection ? (
        <DetectionPopup
          detection={activeDetection}
          className={activeDetectionClassName}
          onClose={handleCloseDetection}
        />
      ) : null}
    </MapView>
  );
}
