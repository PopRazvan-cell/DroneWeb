import { useQuery } from '@tanstack/react-query';
import { apiClient, unwrap } from '@/api/client';
import { queryKeys } from '@/api/queryKeys';
import { fetchAnalysisDetections, fetchParcelTimeline } from './api';

export function useParcel(parcelId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.parcels.detail(parcelId ?? ''),
    queryFn: ({ signal }) =>
      unwrap(
        apiClient.GET('/api/v1/parcels/{parcel_id}', {
          params: { path: { parcel_id: parcelId ?? '' } },
          signal,
        }),
      ),
    enabled: Boolean(parcelId),
  });
}

export function useParcelTimeline(parcelId: string | undefined) {
  // TODO api-request: endpoint-ul timeline lipsește din openapi.json (H4); în mock vine din MSW.
  return useQuery({
    queryKey: queryKeys.parcels.timeline(parcelId ?? ''),
    queryFn: ({ signal }) => fetchParcelTimeline(parcelId ?? '', signal),
    enabled: Boolean(parcelId),
  });
}

export function useAnalysisDetections(analysisId: string | null | undefined) {
  // TODO api-request: endpoint-ul detections.geojson lipsește din openapi.json (H4).
  return useQuery({
    queryKey: queryKeys.analyses.detections(analysisId ?? ''),
    queryFn: ({ signal }) => fetchAnalysisDetections(analysisId ?? '', signal),
    enabled: Boolean(analysisId),
  });
}
