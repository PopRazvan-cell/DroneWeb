import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@/styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/App';

function isMockServiceWorkerRegistration(registration: ServiceWorkerRegistration): boolean {
  return [registration.active, registration.waiting, registration.installing].some(
    (worker) => worker?.scriptURL.endsWith('/mockServiceWorker.js') ?? false,
  );
}

async function unregisterMockServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) {
    return;
  }

  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations
        .filter(isMockServiceWorkerRegistration)
        .map((registration) => registration.unregister()),
    );
  } catch {
    // Service Worker API poate fi indisponibil în contexte restricționate.
  }
}

async function prepareMocking(): Promise<void> {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const { startMockWorker } = await import('@/mocks/browser');
    await startMockWorker();
    return;
  }

  await unregisterMockServiceWorker();
}

async function bootstrap(): Promise<void> {
  await prepareMocking();

  const rootElement = document.getElementById('root');

  if (!rootElement) {
    throw new Error('Elementul #root nu a fost găsit.');
  }

  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
