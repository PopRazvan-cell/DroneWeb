import { HttpResponse } from 'msw';

export type MockScenario = 'empty' | 'error' | 'slow';

export const MOCK_SCENARIO_QUERY_PARAM = 'mock';
export const DEFAULT_MOCK_SLOW_DELAY_MS = 1200;

let scenarioOverride: MockScenario | null | undefined;
let slowDelayMs = DEFAULT_MOCK_SLOW_DELAY_MS;

export function parseMockScenario(search: string): MockScenario | null {
  const value = new URLSearchParams(search).get(MOCK_SCENARIO_QUERY_PARAM);
  return value === 'empty' || value === 'error' || value === 'slow' ? value : null;
}

export function getActiveMockScenario(): MockScenario | null {
  if (scenarioOverride !== undefined) {
    return scenarioOverride;
  }

  if (typeof window === 'undefined') {
    return null;
  }

  return parseMockScenario(window.location.search);
}

export function setMockScenarioOverride(scenario: MockScenario | null | undefined): void {
  scenarioOverride = scenario;
}

export function setMockSlowDelayMs(ms: number): void {
  slowDelayMs = ms;
}

export function resetMockScenarioSettings(): void {
  scenarioOverride = undefined;
  slowDelayMs = DEFAULT_MOCK_SLOW_DELAY_MS;
}

export function problemJsonResponse(
  status: number,
  title: string,
  detail: string,
  type = 'about:blank',
): Response {
  return HttpResponse.json(
    { type, title, status, detail },
    {
      status,
      headers: { 'Content-Type': 'application/problem+json' },
    },
  );
}

export async function respondWithScenario(options: {
  normal: () => Response;
  empty?: () => Response;
}): Promise<Response> {
  const scenario = getActiveMockScenario();

  if (scenario === 'error') {
    return problemJsonResponse(
      500,
      'Eroare simulată',
      'Scenariul ?mock=error simulează o eroare de server.',
      'https://agridrone.dev/problems/mock-error',
    );
  }

  if (scenario === 'slow') {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, slowDelayMs);
    });
  }

  if (scenario === 'empty') {
    if (options.empty) {
      return options.empty();
    }
    return problemJsonResponse(
      404,
      'Not Found',
      'Resursa nu există în scenariul ?mock=empty.',
      'https://agridrone.dev/problems/not-found',
    );
  }

  return options.normal();
}
