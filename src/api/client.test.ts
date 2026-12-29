import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { i18n } from '@/lib/i18n';

type ClientModule = typeof import('./client');

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function problemResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  });
}

async function loadClient(token = 'test-token'): Promise<ClientModule> {
  vi.resetModules();
  vi.stubEnv('VITE_API_URL', 'http://api.test');
  vi.stubEnv('VITE_DEV_TOKEN', token);
  return import('./client');
}

describe('clientul API', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('adaugă header-ul Authorization: Bearer când token-ul de dev e configurat', async () => {
    const { apiClient, unwrap } = await loadClient();
    fetchMock.mockResolvedValueOnce(
      jsonResponse([{ code: 3, class_name: 'water', color: '#1E88E5' }]),
    );

    const classes = await unwrap(apiClient.GET('/api/v1/meta/classes'));

    expect(classes).toEqual([{ code: 3, class_name: 'water', color: '#1E88E5' }]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const request = fetchMock.mock.calls[0]?.[0] as Request | undefined;
    expect(request?.url).toBe('http://api.test/api/v1/meta/classes');
    expect(request?.headers.get('Authorization')).toBe('Bearer test-token');
  });

  it('nu trimite Authorization când token-ul de dev lipsește', async () => {
    const { apiClient, unwrap } = await loadClient('');
    fetchMock.mockResolvedValueOnce(jsonResponse([]));

    await unwrap(apiClient.GET('/api/v1/meta/classes'));

    const request = fetchMock.mock.calls[0]?.[0] as Request | undefined;
    expect(request?.headers.has('Authorization')).toBe(false);
  });

  it('transformă un 404 problem+json în ApiError cu title și detail', async () => {
    const { ApiError, apiClient, unwrap } = await loadClient();
    fetchMock.mockResolvedValueOnce(
      problemResponse(404, {
        type: 'https://agridrone.dev/problems/not-found',
        title: 'Not Found',
        status: 404,
        detail: 'Parcela nu există.',
        instance: '/api/v1/meta/classes',
      }),
    );

    const error = await unwrap(apiClient.GET('/api/v1/meta/classes')).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      name: 'ApiError',
      status: 404,
      title: 'Not Found',
      detail: 'Parcela nu există.',
      type: 'https://agridrone.dev/problems/not-found',
    });
    expect((error as Error).message).toBe('Parcela nu există.');
  });

  it('transformă erorile de rețea în NetworkError', async () => {
    const { NetworkError, apiClient, unwrap } = await loadClient();
    const cause = new TypeError('Failed to fetch');
    fetchMock.mockRejectedValueOnce(cause);

    const error = await unwrap(apiClient.GET('/api/v1/meta/classes')).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(NetworkError);
    expect((error as Error).message).toBe(i18n.errors.network);
    expect((error as Error).cause).toBe(cause);
  });

  it('folosește un fallback pentru erori fără corp problem+json', async () => {
    const { ApiError, apiClient, unwrap } = await loadClient();
    fetchMock.mockResolvedValueOnce(
      new Response('Bad Gateway', {
        status: 502,
        statusText: 'Bad Gateway',
        headers: { 'Content-Type': 'text/plain' },
      }),
    );

    const error = await unwrap(apiClient.GET('/api/v1/meta/classes')).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 502,
      title: 'Bad Gateway',
      detail: 'Bad Gateway',
      type: 'about:blank',
    });
  });
});
