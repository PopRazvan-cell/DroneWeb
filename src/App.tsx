import { MantineProvider } from '@mantine/core';
import { QueryClientProvider } from '@tanstack/react-query';
import type { ComponentProps } from 'react';
import { RouterProvider } from 'react-router-dom';
import { appRouter } from '@/app/router';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Toast } from '@/components/Toast';
import { queryClient } from '@/lib/queryClient';

type AppRouter = ComponentProps<typeof RouterProvider>['router'];

interface AppProps {
  router?: AppRouter;
}

export function App({ router = appRouter }: AppProps) {
  return (
    <MantineProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <Toast />
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ErrorBoundary>
    </MantineProvider>
  );
}
