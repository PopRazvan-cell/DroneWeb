import { useQuery } from '@tanstack/react-query';
import { apiClient, unwrap } from '@/api/client';
import { queryKeys } from '@/api/queryKeys';

export function useFarms() {
  return useQuery({
    queryKey: queryKeys.farms.list(),
    queryFn: ({ signal }) =>
      unwrap(
        apiClient.GET('/api/v1/farms', {
          params: { query: { limit: 200 } },
          signal,
        }),
      ),
  });
}
