import { problemJsonResponse } from '../scenario';

export function paginate<T>(items: T[], url: URL): { items: T[]; total: number } {
  const rawLimit = Number.parseInt(url.searchParams.get('limit') ?? '50', 10);
  const rawOffset = Number.parseInt(url.searchParams.get('offset') ?? '0', 10);
  const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(rawLimit, 200) : 50;
  const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? rawOffset : 0;

  return {
    items: items.slice(offset, offset + limit),
    total: items.length,
  };
}

export function notFoundResponse(detail: string): Response {
  return problemJsonResponse(404, 'Not Found', detail, 'https://agridrone.dev/problems/not-found');
}
