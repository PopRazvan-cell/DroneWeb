import { useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { parseVisibleLayers, serializeVisibleLayers, type ParcelLayerId } from './layers';
import type { AnalysisSummary, ParcelTimelineItem } from './types';

export interface ParcelViewState {
  selectedFlightId: string | null;
  selectedItem: ParcelTimelineItem | null;
  previousAnalysis: AnalysisSummary | null;
  visibleLayers: ParcelLayerId[];
  selectFlight: (flightId: string) => void;
  setLayerVisible: (layerId: ParcelLayerId, visible: boolean) => void;
}

export function useParcelViewState(items: readonly ParcelTimelineItem[]): ParcelViewState {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedFlightId = searchParams.get('flight');
  const layersParam = searchParams.get('layers');

  const latestFlightId = items.length > 0 ? (items[items.length - 1]?.flight.id ?? null) : null;
  const selectedFlightId =
    requestedFlightId && items.some((item) => item.flight.id === requestedFlightId)
      ? requestedFlightId
      : latestFlightId;

  const selectedIndex = selectedFlightId
    ? items.findIndex((item) => item.flight.id === selectedFlightId)
    : -1;
  const selectedItem = selectedIndex >= 0 ? (items[selectedIndex] ?? null) : null;
  const previousItem = selectedIndex > 0 ? (items[selectedIndex - 1] ?? null) : null;

  const visibleLayers = useMemo(() => parseVisibleLayers(layersParam), [layersParam]);
  const serializedLayers = serializeVisibleLayers(visibleLayers);

  const updateSearch = useCallback(
    (mutate: (params: URLSearchParams) => void, options?: { replace?: boolean }) => {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        mutate(next);
        return next;
      }, options);
    },
    [setSearchParams],
  );

  useEffect(() => {
    if (!selectedFlightId) {
      return;
    }
    if (
      searchParams.get('flight') === selectedFlightId &&
      searchParams.get('layers') === serializedLayers
    ) {
      return;
    }

    updateSearch(
      (next) => {
        next.set('flight', selectedFlightId);
        next.set('layers', serializedLayers);
      },
      { replace: true },
    );
  }, [selectedFlightId, serializedLayers, searchParams, updateSearch]);

  const selectFlight = useCallback(
    (flightId: string) => {
      updateSearch((next) => {
        next.set('flight', flightId);
      });
    },
    [updateSearch],
  );

  const setLayerVisible = useCallback(
    (layerId: ParcelLayerId, visible: boolean) => {
      updateSearch((next) => {
        const current = parseVisibleLayers(next.get('layers'));
        const nextLayers = visible
          ? [...current, layerId]
          : current.filter((entry) => entry !== layerId);
        next.set('layers', serializeVisibleLayers(nextLayers));
      });
    },
    [updateSearch],
  );

  return {
    selectedFlightId,
    selectedItem,
    previousAnalysis: previousItem?.analysis ?? null,
    visibleLayers,
    selectFlight,
    setLayerVisible,
  };
}
