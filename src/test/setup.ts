import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll } from 'vitest';

if (import.meta.env.VITE_USE_MOCKS === 'true') {
  const { resetMockServer, startMockServer, stopMockServer } = await import('@/mocks/server');

  beforeAll(() => {
    startMockServer();
  });

  afterEach(() => {
    resetMockServer();
  });

  afterAll(() => {
    stopMockServer();
  });
}
