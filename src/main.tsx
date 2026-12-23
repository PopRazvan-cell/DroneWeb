import { StrictMode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import { App } from '@/App';
import { queryClient } from '@/lib/queryClient';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Elementul #root nu a fost găsit.');
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
