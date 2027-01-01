import { Box, Button, SegmentedControl, Stack } from '@mantine/core';
import { useCallback, useMemo, useState } from 'react';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { Map as MaplibreMap, MapGeoJSONFeature } from 'maplibre-gl';
import { Link, useParams } from 'react-router-dom';
import { useChartTheme } from '@/components/chart';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Loading } from '@/components/Loading';
import { PageHeader } from '@/components/PageHeader';
import { GeoJsonLayer, MapView, type FitBoundsGeometry, type MapBounds } from '@/components/map';
import { ParcelComparisonChart } from '@/features/charts/ParcelComparisonChart';
import { i18n } from '@/lib/i18n';
import { useClasses } from '@/lib/useClasses';
import { kpiColor } from './colorScale';
import { KpiLegend } from './KpiLegend';
import { ParcelList } from './ParcelList';
import { ParcelPopup } from './ParcelPopup';
import type { FarmKpiMetric, FarmMapItem } from './types';
import { useFarmMapData } from './useFarmMapData';

interface ParcelFeatureProperties {
  parcel_id: string;
  name: string;
  fill_color: string;
  has_analysis: boolean;
}

type ParcelFeature = Feature<Geometry, ParcelFeatureProperties>;

function metricValue(item: FarmMapItem, metric: FarmKpiMetric): number | null {
  return metric === 'water' ? item.waterPct : item.gapPct;
}

export function FarmMapPage() {
  const { farmId } = useParams<{ farmId: string }>();

  return <FarmMapContent key={farmId ?? 'none'} farmId={farmId} />;
}

function FarmMapContent({ farmId }: { farmId: string | undefined }) {
  const { items, isPending, error } = useFarmMapData(farmId);
  const classesQuery = useClasses();
  const chartTheme = useChartTheme();
  const [metric, setMetric] = useState<FarmKpiMetric>('water');
  const [selectedParcelId, setSelectedParcelId] = useState<string | null>(null);
  const [zoomBounds, setZoomBounds] = useState<FitBoundsGeometry | null>(null);

  const initialFitBounds = useMemo<FeatureCollection | null>(() => {
    if (items.length === 0) {
      return null;
    }
    return {
      type: 'FeatureCollection',
      features: items.map((item) => ({
        type: 'Feature',
        properties: {},
        geometry: item.parcel.geom as unknown as Geometry,
      })),
    };
  }, [items]);

  const fillData = useMemo<FeatureCollection<Geometry, ParcelFeatureProperties>>(
    () => ({
      type: 'FeatureCollection',
      features: items.map((item): ParcelFeature => {
        const value = metricValue(item, metric);
        const hasAnalysis = item.waterPct !== null || item.gapPct !== null;
        return {
          type: 'Feature',
          properties: {
            parcel_id: item.id,
            name: item.name,
            fill_color: kpiColor(value),
            has_analysis: hasAnalysis,
          },
          geometry: item.parcel.geom as unknown as Geometry,
        };
      }),
    }),
    [items, metric],
  );

  const analyzedOutlineData = useMemo<FeatureCollection<Geometry, ParcelFeatureProperties>>(
    () => ({
      type: 'FeatureCollection',
      features: fillData.features.filter((feature) => feature.properties?.has_analysis),
    }),
    [fillData],
  );

  const noAnalysisOutlineData = useMemo<FeatureCollection<Geometry, ParcelFeatureProperties>>(
    () => ({
      type: 'FeatureCollection',
      features: fillData.features.filter((feature) => !feature.properties?.has_analysis),
    }),
    [fillData],
  );

  const selectedItem = selectedParcelId
    ? (items.find((item) => item.id === selectedParcelId) ?? null)
    : null;

  const handleParcelClick = useCallback((feature: MapGeoJSONFeature) => {
    const parcelId = feature.properties?.parcel_id;
    if (typeof parcelId === 'string') {
      setSelectedParcelId(parcelId);
    }
  }, []);

  const handleZoomToParcel = useCallback((parcelId: string, bounds: MapBounds | null) => {
    setSelectedParcelId(parcelId);
    if (bounds) {
      setZoomBounds([bounds[0][0], bounds[0][1], bounds[1][0], bounds[1][1]]);
    }
  }, []);

  const handleMapLoad = useCallback((map: MaplibreMap) => {
    if (import.meta.env.DEV || import.meta.env.VITE_USE_MOCKS === 'true') {
      (window as unknown as { __agridroneFarmMap?: MaplibreMap }).__agridroneFarmMap = map;
    }
  }, []);

  const handleClosePopup = useCallback(() => {
    setSelectedParcelId(null);
  }, []);

  return (
    <Box>
      <PageHeader
        title={i18n.pages.farmMap.title}
        description={i18n.pages.farmMap.description}
        actions={
          <SegmentedControl
            aria-label={i18n.farmMap.metricLabel}
            value={metric}
            onChange={(value) => {
              if (value === 'water' || value === 'gap') {
                setMetric(value);
              }
            }}
            data={[
              { value: 'water', label: i18n.farmMap.metrics.water },
              { value: 'gap', label: i18n.farmMap.metrics.gap },
            ]}
          />
        }
      />

      {isPending ? <Loading /> : null}

      {!isPending && error ? <ErrorState error={error} /> : null}

      {!isPending && !error && items.length === 0 ? (
        <EmptyState
          title={i18n.farmMap.emptyTitle}
          description={i18n.farmMap.emptyDescription}
          action={
            <Button component={Link} to="/parcels/import" variant="light">
              {i18n.farmMap.importAction}
            </Button>
          }
        />
      ) : null}

      {!isPending && !error && items.length > 0 ? (
        <Stack gap="md">
          <Box
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--mantine-spacing-md)',
              alignItems: 'flex-start',
            }}
          >
            <Box
              style={{
                flex: '1 1 520px',
                minWidth: 0,
                position: 'relative',
                height: 'min(640px, calc(100vh - 220px))',
                minHeight: 360,
                overflow: 'hidden',
                borderRadius: 'var(--mantine-radius-md)',
                border: '1px solid var(--mantine-color-gray-3)',
              }}
            >
              <MapView
                baseStyle={import.meta.env.VITE_USE_MOCKS === 'true' ? 'none' : 'osm'}
                fitBounds={zoomBounds ?? initialFitBounds}
                fitBoundsPadding={40}
                fitBoundsMaxZoom={18}
                onLoad={handleMapLoad}
              >
                <GeoJsonLayer
                  id="farm-parcels-fill"
                  data={fillData}
                  onClick={handleParcelClick}
                  paint={{
                    'fill-color': ['get', 'fill_color'],
                    'fill-opacity': 0.6,
                  }}
                />
                <GeoJsonLayer
                  id="farm-parcels-outline"
                  data={analyzedOutlineData}
                  layerType="line"
                  paint={{ 'line-color': '#ffffff', 'line-width': 2 }}
                />
                <GeoJsonLayer
                  id="farm-parcels-outline-no-analysis"
                  data={noAnalysisOutlineData}
                  layerType="line"
                  paint={{
                    'line-color': '#757575',
                    'line-width': 2,
                    'line-dasharray': [2, 2],
                  }}
                />
              </MapView>

              {selectedItem ? (
                <ParcelPopup item={selectedItem} metric={metric} onClose={handleClosePopup} />
              ) : null}

              <Box pos="absolute" bottom={12} right={12} style={{ zIndex: 2 }}>
                <KpiLegend />
              </Box>
            </Box>

            <Box style={{ flex: '1 1 340px', minWidth: 0 }}>
              <ParcelList
                items={items}
                metric={metric}
                selectedParcelId={selectedParcelId}
                onZoom={handleZoomToParcel}
              />
            </Box>
          </Box>

          <Box component="section" aria-label={i18n.charts.sectionLabel}>
            {classesQuery.isPending ? <Loading label={i18n.charts.loading} /> : null}
            {classesQuery.isError ? <ErrorState error={classesQuery.error} /> : null}
            {classesQuery.data ? (
              <ParcelComparisonChart
                items={items}
                metric={metric}
                classes={classesQuery.data}
                theme={chartTheme}
              />
            ) : null}
          </Box>
        </Stack>
      ) : null}
    </Box>
  );
}

export const Component = FarmMapPage;
