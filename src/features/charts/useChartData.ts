import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { fetchFarmWeather, fetchParcelStats } from './api';

export function useParcelStats(parcelId: string | undefined) {
  // TODO api-request: endpoint-ul stats lipsește din openapi.json (H4).
  return useQuery({
    queryKey: queryKeys.parcels.stats(parcelId ?? ''),
    queryFn: ({ signal }) => fetchParcelStats(parcelId ?? '', signal),
    enabled: Boolean(parcelId),
  });
}

export function useFarmWeather(farmId: string | undefined) {
  // TODO api-request: endpoint-ul weather lipsește din openapi.json (H4).
  return useQuery({
    queryKey: queryKeys.farms.weather(farmId ?? ''),
    queryFn: ({ signal }) => fetchFarmWeather(farmId ?? '', signal),
    enabled: Boolean(farmId),
  });
}
