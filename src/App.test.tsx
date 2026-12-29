import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { routes } from '@/app/router';
import { i18n } from '@/lib/i18n';

describe('App', () => {
  it('se randează fără erori', async () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/login'] });

    render(<App router={router} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: i18n.pages.login.title })).toBeInTheDocument();
    });
  });
});
