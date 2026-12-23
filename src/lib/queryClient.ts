import { QueryClient } from '@tanstack/react-query';
import { ApiError, NetworkError } from '@/api/client';

export const MAX_QUERY_RETRIES = 2;
export const DEFAULT_STALE_TIME_MS = 30_000;

export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_QUERY_RETRIES) {
    return false;
  }

  if (error instanceof NetworkError) {
    return true;
  }

  return error instanceof ApiError && error.status >= 500;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: DEFAULT_STALE_TIME_MS,
      retry: shouldRetryQuery,
    },
  },
});
