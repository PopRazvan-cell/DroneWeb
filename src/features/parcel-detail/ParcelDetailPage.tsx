import { Alert, Box, Button, Group, Stack } from '@mantine/core';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import type { Map as MaplibreMap } from 'maplibre-gl';
import { Link, useParams } from 'react-router-dom';
import { useChartTheme } from '@/components/chart';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Loading } from '@/components/Loading';
import { PageHeader } from '@/components/PageHeader';
import { ParcelCharts } from '@/features/charts/ParcelCharts';
import { useFarmWeather, useParcelStats } from '@/features/charts/useChartData';
import { i18n } from '@/lib/i18n';
import { useClasses } from '@/lib/useClasses';
import { KpiCards } from './KpiCards';
import { DEFAULT_LAYER_OPACITIES, type ParcelLayerId } from './layers';
import { ParcelMap } from './ParcelMap';
import { Timeline } from './Timeline';
import type { ParcelTimelineItem } from './types';
import { useParcel, useParcelTimeline } from './useParcelDetail';
import { useParcelViewState } from './useParcelUrlState';

function sortTimelineItems(items: readonly ParcelTimelineItem[]): ParcelTimelineItem[] {
  return [...items].sort((a, b) => {
    const timeDiff = new Date(a.flight.flown_at).getTime() - new Date(b.flight.flown_at).getTime();
    return timeDiff !== 0 ? timeDiff : a.flight.id.localeCompare(b.flight.id);
  });
}

function PageHeading({ actions }: { actions?: ReactNode }) {
  return (
    <PageHeader
      title={i18n.pages.parcelDetail.title}
      description={i18n.pages.parcelDetail.description}
      actions={actions}
    />
  );
}

export function ParcelDetailPage() {
  const { parcelId } = useParams<{ parcelId: string }>();

  return <ParcelDetailContent key={parcelId ?? 'none'} parcelId={parcelId} />;
}

function ParcelDetailContent({ parcelId }: { parcelId: string | undefined }) {
  const parcelQuery = useParcel(parcelId);
  const timelineQuery = useParcelTimeline(parcelId);
  const classesQuery = useClasses();
  const statsQuery = useParcelStats(parcelId);
  const weatherQuery = useFarmWeather(parcelQuery.data?.farm_id);
  const chartTheme = useChartTheme();

  const timelineItems = useMemo(
    () => sortTimelineItems(timelineQuery.data?.items ?? []),
    [timelineQuery.data],
  );

  const {
    selectedFlightId,
    selectedItem,
    previousAnalysis,
    visibleLayers,
    selectFlight,
    setLayerVisible,
  } = useParcelViewState(timelineItems);

  const [opacities, setOpacities] = useState<Record<ParcelLayerId, number>>({
    ...DEFAULT_LAYER_OPACITIES,
  });

  const handleLayerOpacityChange = useCallback((layerId: ParcelLayerId, opacity: number) => {
    setOpacities((previous) => ({ ...previous, [layerId]: opacity }));
  }, []);

  const handleMapLoad = useCallback((map: MaplibreMap) => {
    if (import.meta.env.DEV || import.meta.env.VITE_USE_MOCKS === 'true') {
      (window as unknown as { __agridroneParcelMap?: MaplibreMap }).__agridroneParcelMap = map;
    }
  }, []);

  const isPending = parcelQuery.isPending || timelineQuery.isPending || classesQuery.isPending;
  const error = parcelQuery.error ?? timelineQuery.error ?? classesQuery.error ?? null;

  if (isPending) {
    return (
      <Box>
        <PageHeading />
        <Loading />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <PageHeading />
        <ErrorState error={error} />
      </Box>
    );
  }

  if (timelineItems.length === 0 || !selectedItem || !parcelQuery.data || !classesQuery.data) {
    return (
      <Box>
        <PageHeading />
        <EmptyState
          title={i18n.parcelDetail.emptyTitle}
          description={i18n.parcelDetail.emptyDescription}
        />
      </Box>
    );
  }

  const parcel = parcelQuery.data;
  const classes = classesQuery.data;
  const selectedFlightIdForLinks = selectedItem.flight.id;
  const chartError = statsQuery.error ?? weatherQuery.error ?? null;
  const chartsPending = statsQuery.isPending || weatherQuery.isPending;

  const actions = (
    <Group gap="xs" wrap="wrap">
      <Button component={Link} to={`/parcels/${parcel.id}/compare`} variant="light" size="sm">
        {i18n.parcelDetail.actions.compare}
      </Button>
      <Button
        component={Link}
        to={`/flights/${selectedFlightIdForLinks}/media`}
        variant="light"
        size="sm"
      >
        {i18n.parcelDetail.actions.gallery}
      </Button>
      <Button component={Link} to={`/reports?parcel=${parcel.id}`} variant="light" size="sm">
        {i18n.parcelDetail.actions.export}
      </Button>
      <Button
        component={Link}
        to={`/flights/${selectedFlightIdForLinks}/upload`}
        variant="light"
        size="sm"
      >
        {i18n.parcelDetail.actions.newFlight}
      </Button>
    </Group>
  );

  return (
    <Box>
      <PageHeading actions={actions} />

      <Stack gap="md">
        {!selectedItem.orthomosaic_id ? (
          <Alert color="blue" variant="light">
            {i18n.parcelDetail.map.noOrtho}
          </Alert>
        ) : null}

        <Box
          pos="relative"
          h="min(600px, calc(100vh - 260px))"
          mih={360}
          style={{
            overflow: 'hidden',
            borderRadius: 'var(--mantine-radius-md)',
            border: '1px solid var(--mantine-color-gray-3)',
          }}
        >
          <ParcelMap
            parcel={parcel}
            flight={selectedItem}
            classes={classes}
            visibleLayers={visibleLayers}
            opacities={opacities}
            onLayerVisibleChange={setLayerVisible}
            onLayerOpacityChange={handleLayerOpacityChange}
            onMapLoad={handleMapLoad}
          />
        </Box>

        <Timeline
          items={timelineItems}
          selectedFlightId={selectedFlightId}
          onSelect={selectFlight}
        />

        <KpiCards
          analysis={selectedItem.analysis}
          previousAnalysis={previousAnalysis}
          status={selectedItem.analysis_status}
        />

        <Box component="section" aria-label={i18n.charts.sectionLabel}>
          {chartsPending ? <Loading label={i18n.charts.loading} /> : null}
          {!chartsPending && chartError ? <ErrorState error={chartError} /> : null}
          {!chartsPending && !chartError && statsQuery.data && weatherQuery.data ? (
            <ParcelCharts
              stats={statsQuery.data.items}
              weather={weatherQuery.data.items}
              classes={classes}
              theme={chartTheme}
            />
          ) : null}
        </Box>
      </Stack>
    </Box>
  );
}

export const Component = ParcelDetailPage;
