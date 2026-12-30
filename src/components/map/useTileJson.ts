import { useQuery } from '@tanstack/react-query';
import { ApiError, NetworkError } from '@/api/client';
import { queryKeys } from '@/api/queryKeys';
import { i18n } from '@/lib/i18n';

export interface TileJson {
  tilejson?: string;
  name?: string;
  description?: string;
  version?: string;
  attribution?: string;
  template?: string;
  tiles: string[];
  grids?: string[];
  data?: string[];
  minzoom?: number;
  maxzoom?: number;
  bounds?: [number, number, number, number];
  center?: [number, number, number];
  scheme?: 'xyz' | 'tms';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isTileJson(value: unknown): value is TileJson {
  return (
    isRecord(value) &&
    Array.isArray(value.tiles) &&
    value.tiles.length > 0 &&
    value.tiles.every((entry) => typeof entry === 'string')
  );
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (isRecord(error) && error.name === 'AbortError')
  );
}

export function resolveApiUrl(
  url: string,
  apiBaseUrl = import.meta.env.VITE_API_URL ?? '',
): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//')) {
    return url;
  }

  const base = apiBaseUrl.trim().replace(/\/+$/, '');
  if (!base) {
    return url.startsWith('/') ? url : `/${url}`;
  }

  return `${base}/${url.replace(/^\/+/, '')}`;
}

function tileJsonError(response: Response, error: unknown): ApiError {
  const fallbackTitle = response.statusText.trim() || `HTTP ${response.status}`;

  if (isRecord(error)) {
    const title = typeof error.title === 'string' ? error.title : fallbackTitle;
    const detail = typeof error.detail === 'string' ? error.detail : title;
    const type = typeof error.type === 'string' ? error.type : 'about:blank';
    return new ApiError({ status: response.status, title, detail, type });
  }

  return new ApiError({
    status: response.status,
    title: fallbackTitle,
    detail: fallbackTitle,
    type: 'about:blank',
  });
}

async function fetchTileJson(url: string, signal?: AbortSignal): Promise<TileJson> {
  const token = import.meta.env.VITE_DEV_TOKEN;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(resolveApiUrl(url), { signal, headers });
  } catch (cause) {
    if (isAbortError(cause)) {
      throw cause;
    }
    throw new NetworkError(i18n.errors.network, { cause });
  }

  if (!response.ok) {
    let errorBody: unknown;
    try {
      errorBody = await response.json();
    } catch {
      errorBody = undefined;
    }
    throw tileJsonError(response, errorBody);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError({
      status: response.status,
      title: i18n.errors.unexpectedTitle,
      detail: i18n.map.invalidTileJson,
      type: 'about:blank',
    });
  }

  if (!isTileJson(data)) {
    throw new ApiError({
      status: response.status,
      title: i18n.errors.unexpectedTitle,
      detail: i18n.map.invalidTileJson,
      type: 'about:blank',
    });
  }

  return data;
}

export function useTileJson(url: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.map.tileJson(url ?? ''),
    queryFn: ({ signal }) => fetchTileJson(url ?? '', signal),
    enabled: Boolean(url),
  });
}
