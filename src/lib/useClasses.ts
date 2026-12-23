import { useQuery } from '@tanstack/react-query';
import { apiClient, unwrap } from '@/api/client';
import { queryKeys } from '@/api/queryKeys';

export function useClasses() {
  return useQuery({
    queryKey: queryKeys.meta.classes(),
    queryFn: ({ signal }) => unwrap(apiClient.GET('/api/v1/meta/classes', { signal })),
    staleTime: Infinity,
  });
}
