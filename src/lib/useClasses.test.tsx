import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

type UseClasses = typeof import('./useClasses').useClasses;

const CONTRACT_CLASS_COLORS = [
  '#A1887F',
  '#43A047',
  '#1E88E5',
  '#5D4037',
  '#FDD835',
  '#E53935',
  '#9E9E9E',
];

let useClasses: UseClasses;
let fetchMock: ReturnType<typeof vi.fn>;

beforeAll(async () => {
  vi.stubEnv('VITE_API_URL', 'http://api.test');
  vi.stubEnv('VITE_DEV_TOKEN', 'test-token');
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  ({ useClasses } = await import('./useClasses'));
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

function collectFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    return entry.isDirectory() ? collectFiles(fullPath) : [fullPath];
  });
}

describe('useClasses', () => {
  it('întoarce clasele și culorile primite de la API', async () => {
    const response = [
      { code: 0, class_name: 'nodata', color: 'transparent' },
      { code: 3, class_name: 'water', color: '#1E88E5' },
    ];
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(response), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const { result } = renderHook(() => useClasses(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(response);
    expect(result.current.data?.[1]?.color).toBe('#1E88E5');
    const request = fetchMock.mock.calls[0]?.[0] as Request | undefined;
    expect(request?.url).toBe('http://api.test/api/v1/meta/classes');
  });

  it('nu are culori sau tabele de clase scrise de mână în codul din src/', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const offenders = collectFiles(srcDir)
      .filter((file) => /\.(ts|tsx|json)$/.test(file))
      .filter((file) => !/\.test\.(ts|tsx)$/.test(file))
      .filter((file) => !file.includes(`${path.sep}test${path.sep}`))
      .filter((file) => !file.endsWith(`${path.sep}api${path.sep}schema.d.ts`))
      // Contractele permit tabela de clase doar în fixture-ul MSW.
      .filter((file) => !file.includes(`${path.sep}mocks${path.sep}fixtures${path.sep}`))
      .filter((file) => {
        const content = readFileSync(file, 'utf8').toLowerCase();
        return CONTRACT_CLASS_COLORS.some((color) => content.includes(color.toLowerCase()));
      })
      .map((file) => path.relative(process.cwd(), file));

    expect(offenders).toEqual([]);
  });
});
