import { describe, expect, it } from 'vitest';
import { ApiError, NetworkError } from '@/api/client';
import {
  DEFAULT_STALE_TIME_MS,
  MAX_QUERY_RETRIES,
  queryClient,
  shouldRetryQuery,
} from './queryClient';

function apiError(status: number): ApiError {
  return new ApiError({
    status,
    title: 'Eroare',
    detail: 'Detaliu',
    type: 'about:blank',
  });
}

describe('shouldRetryQuery', () => {
  it('reîncearcă erorile de rețea, maximum 2 încercări', () => {
    const error = new NetworkError();

    expect(shouldRetryQuery(0, error)).toBe(true);
    expect(shouldRetryQuery(1, error)).toBe(true);
    expect(shouldRetryQuery(MAX_QUERY_RETRIES, error)).toBe(false);
  });

  it('reîncearcă doar erorile API 5xx', () => {
    expect(shouldRetryQuery(0, apiError(500))).toBe(true);
    expect(shouldRetryQuery(1, apiError(503))).toBe(true);
    expect(shouldRetryQuery(2, apiError(500))).toBe(false);
    expect(shouldRetryQuery(0, apiError(400))).toBe(false);
    expect(shouldRetryQuery(0, apiError(404))).toBe(false);
  });

  it('nu reîncearcă alte erori', () => {
    expect(shouldRetryQuery(0, new Error('altceva'))).toBe(false);
  });
});

describe('queryClient', () => {
  it('are staleTime implicit 30 s și retry-ul configurat', () => {
    const queries = queryClient.getDefaultOptions().queries;

    expect(queries?.staleTime).toBe(DEFAULT_STALE_TIME_MS);
    expect(DEFAULT_STALE_TIME_MS).toBe(30_000);
    expect(queries?.retry).toBe(shouldRetryQuery);
  });
});
