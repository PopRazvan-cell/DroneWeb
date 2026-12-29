import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import farmsFixture from '@/mocks/fixtures/farms.json';

type UseFarms = typeof import('./useFarms').useFarms;

let useFarms: UseFarms;
let fetchMock: ReturnType<typeof vi.fn>;

beforeAll(async () => {
  vi.stubEnv('VITE_API_URL', 'http://api.test');
  vi.stubEnv('VITE_DEV_TOKEN', 'test-token');
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  ({ useFarms } = await import('./useFarms'));
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

beforeEach(() => {
  fetchMock.mockReset();
});

function createWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe('useFarms', () => {
  it('încarcă fermele din API', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(farmsFixture), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const { result } = renderHook(() => useFarms(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(
      expect.objectContaining({
        total: 2,
        items: expect.arrayContaining([
          expect.objectContaining({ id: '11111111-1111-4111-8111-111111111111' }),
          expect.objectContaining({ id: '11111111-1111-4111-8111-111111111112' }),
        ]),
      }),
    );
    const request = fetchMock.mock.calls[0]?.[0] as Request | undefined;
    expect(request?.url).toBe('http://api.test/api/v1/farms?limit=200');
  });
});
