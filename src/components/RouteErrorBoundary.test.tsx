import { screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ApiError } from '@/api/client';
import { i18n } from '@/lib/i18n';
import { renderWithMantine } from '@/test/render';
import { RouteErrorBoundary } from './RouteErrorBoundary';

describe('RouteErrorBoundary', () => {
  it('afișează eroarea de rută pentru ApiError', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: <div>ok</div>,
          loader: () => {
            throw new ApiError({
              status: 404,
              title: 'Not Found',
              detail: 'Resursa nu există.',
              type: 'about:blank',
            });
          },
          errorElement: <RouteErrorBoundary />,
        },
      ],
      { initialEntries: ['/'] },
    );

    renderWithMantine(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: i18n.errors.routeTitle })).toBeInTheDocument();
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Not Found');
    expect(screen.getByRole('alert')).toHaveTextContent('Resursa nu există.');
  });
});
