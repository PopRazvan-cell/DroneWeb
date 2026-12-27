import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);

let started = false;

export function startMockServer(): void {
  if (started) {
    return;
  }
  server.listen({ onUnhandledFrame: 'bypass' });
  started = true;
}

export function stopMockServer(): void {
  if (!started) {
    return;
  }
  server.close();
  started = false;
}

export function resetMockServer(): void {
  server.resetHandlers();
}
