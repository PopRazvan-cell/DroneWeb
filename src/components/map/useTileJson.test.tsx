import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveApiUrl, useTileJson } from './useTileJson';

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe('resolveApiUrl', () => {
  it('păstrează URL-urile absolute și rezolvă căile relative față de API', () => {
    expect(resolveApiUrl('https://tiles.test/{z}/{x}/{y}.png', 'https://api.test')).toBe(
      'https://tiles.test/{z}/{x}/{y}.png',
    );
    expect(resolveApiUrl('/api/v1/tiles/{z}/{x}/{y}.png', 'https://api.test/')).toBe(
      'https://api.test/api/v1/tiles/{z}/{x}/{y}.png',
    );
    expect(resolveApiUrl('/api/v1/tiles/{z}/{x}/{y}.png', '')).toBe(
      '/api/v1/tiles/{z}/{x}/{y}.png',
    );
  });
});

describe('useTileJson', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', 'http://api.test');
    vi.stubEnv('VITE_DEV_TOKEN', 'test-token');
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('citește tilejson-ul de la API cu tokenul de dev', async () => {
    const tileJson = {
      tiles: ['/api/v1/dev/tiles/ortho/{z}/{x}/{y}.png'],
      minzoom: 15,
      maxzoom: 15,
    };
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(tileJson), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const { result } = renderHook(
      () => useTileJson('/api/v1/orthomosaics/demo/tilejson?layer=ortho'),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(tileJson);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.test/api/v1/orthomosaics/demo/tilejson?layer=ortho',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer test-token' }),
      }),
    );
  });

  it('marchează tilejson-ul invalid ca eroare', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const { result } = renderHook(() => useTileJson('/api/v1/invalid'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(Error);
  });
});
