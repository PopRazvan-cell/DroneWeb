import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { i18n } from '@/lib/i18n';
import { App } from './App';

describe('App', () => {
  it('se randează fără erori', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: i18n.app.title })).toBeInTheDocument();
  });
});
