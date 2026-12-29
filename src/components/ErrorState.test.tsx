import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ApiError, NetworkError } from '@/api/client';
import { i18n } from '@/lib/i18n';
import { renderWithMantine } from '@/test/render';
import { ErrorState } from './ErrorState';

describe('ErrorState', () => {
  it('afișează title și detail pentru ApiError', () => {
    const error = new ApiError({
      status: 404,
      title: 'Not Found',
      detail: 'Parcela nu există.',
      type: 'https://agridrone.dev/problems/not-found',
    });

    renderWithMantine(<ErrorState error={error} />);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Not Found');
    expect(alert).toHaveTextContent('Parcela nu există.');
  });

  it('afișează un mesaj clar pentru NetworkError', () => {
    const error = new NetworkError(i18n.errors.network);

    renderWithMantine(<ErrorState error={error} />);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(i18n.errors.networkTitle);
    expect(alert).toHaveTextContent(i18n.errors.network);
  });

  it('are un fallback pentru erori necunoscute', () => {
    renderWithMantine(<ErrorState error={new Error('boom')} />);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(i18n.errors.unexpectedTitle);
    expect(alert).toHaveTextContent('boom');
  });
});
