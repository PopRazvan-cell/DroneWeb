import createClient, { type Middleware } from 'openapi-fetch';
import type { paths } from '@/api/schema';
import { i18n } from '@/lib/i18n';

export class ApiError extends Error {
  readonly status: number;
  readonly title: string;
  readonly detail: string;
  readonly type: string;

  constructor(init: { status: number; title: string; detail: string; type: string }) {
    super(init.detail);
    this.name = 'ApiError';
    this.status = init.status;
    this.title = init.title;
    this.detail = init.detail;
    this.type = init.type;
  }
}

export class NetworkError extends Error {
  constructor(message = i18n.errors.network, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'NetworkError';
  }
}

export type ApiResult<T> = {
  data?: T;
  error?: unknown;
  response: Response;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (isRecord(error) && error.name === 'AbortError')
  );
}

function toApiError(response: Response, error: unknown): ApiError {
  const fallbackTitle = response.statusText.trim() || `HTTP ${response.status}`;

  if (isRecord(error)) {
    const title = readString(error.title) ?? fallbackTitle;
    const detail = readString(error.detail) ?? title;
    const type = readString(error.type) ?? 'about:blank';
    return new ApiError({ status: response.status, title, detail, type });
  }

  return new ApiError({
    status: response.status,
    title: fallbackTitle,
    detail: fallbackTitle,
    type: 'about:blank',
  });
}

export async function unwrap<T>(resultPromise: Promise<ApiResult<T>>): Promise<T> {
  let result: ApiResult<T>;

  try {
    result = await resultPromise;
  } catch (cause) {
    if (cause instanceof ApiError || cause instanceof NetworkError) {
      throw cause;
    }
    if (isAbortError(cause)) {
      throw cause;
    }
    throw new NetworkError(i18n.errors.network, { cause });
  }

  if (!result.response.ok) {
    throw toApiError(result.response, result.error);
  }

  if (result.data === undefined) {
    throw new ApiError({
      status: result.response.status,
      title: i18n.errors.emptyResponseTitle,
      detail: i18n.errors.emptyResponseDetail,
      type: 'about:blank',
    });
  }

  return result.data;
}

// Token-ul e „coaptă” doar dacă VITE_DEV_TOKEN e setat explicit la build.
// Build-ul de producție standard nu îl are; staging-ul pe API-ul dev îl poate seta
// local (`.env.production.local`), până la autentificarea reală din W19.
const devAuthMiddleware: Middleware = {
  onRequest({ request }) {
    const token = import.meta.env.VITE_DEV_TOKEN;
    if (!token || request.headers.has('Authorization')) {
      return;
    }

    request.headers.set('Authorization', `Bearer ${token}`);
  },
};

export function createApiClient(rawBaseUrl: string = import.meta.env.VITE_API_URL ?? '') {
  const baseUrl = rawBaseUrl.replace(/\/+$/, '');
  const client = createClient<paths>({ baseUrl });
  client.use(devAuthMiddleware);
  return client;
}

export const apiClient = createApiClient();
