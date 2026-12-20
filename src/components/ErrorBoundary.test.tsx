import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { i18n } from '@/lib/i18n';
import { ErrorBoundary } from './ErrorBoundary';

function ThrowingChild(): never {
  throw new Error('boom');
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('randează copiii când nu există erori', () => {
    render(
      <ErrorBoundary>
        <p>conținut</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('conținut')).toBeInTheDocument();
  });

  it('afișează mesajul de rezervă când un copil aruncă o eroare', () => {
    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { name: i18n.errors.boundaryTitle })).toBeInTheDocument();
    expect(screen.getByText(i18n.errors.boundaryDescription)).toBeInTheDocument();
  });
});
