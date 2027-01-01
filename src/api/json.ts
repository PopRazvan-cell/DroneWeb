import { ApiError, NetworkError } from '@/api/client';
import { resolveApiUrl } from '@/components/map';
import { i18n } from '@/lib/i18n';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (isRecord(error) && error.name === 'AbortError')
  );
}

function toError(response: Response, body: unknown): ApiError {
  const fallbackTitle = response.statusText.trim() || `HTTP ${response.status}`;

  if (isRecord(body)) {
    const title = typeof body.title === 'string' && body.title ? body.title : fallbackTitle;
    const detail = typeof body.detail === 'string' && body.detail ? body.detail : title;
    const type = typeof body.type === 'string' && body.type ? body.type : 'about:blank';
    return new ApiError({ status: response.status, title, detail, type });
  }

  return new ApiError({
    status: response.status,
    title: fallbackTitle,
    detail: fallbackTitle,
    type: 'about:blank',
  });
}

export async function fetchApiJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const token = import.meta.env.VITE_DEV_TOKEN;
  const headers: Record<string, string> = { Accept: 'application/json, application/geo+json' };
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
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      body = undefined;
    }
    throw toError(response, body);
  }

  try {
    return await response.json();
  } catch {
    throw new ApiError({
      status: response.status,
      title: i18n.errors.unexpectedTitle,
      detail: i18n.errors.emptyResponseDetail,
      type: 'about:blank',
    });
  }
}
