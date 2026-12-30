import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithMantine } from '@/test/render';
import { ClassLegend } from './ClassLegend';

const classes = [
  { code: 3, class_name: 'water', color: '#1E88E5' },
  { code: 4, class_name: 'wet_soil', color: '#5D4037' },
  { code: 6, class_name: 'gap', color: '#E53935' },
];

vi.mock('@/lib/useClasses', () => ({
  useClasses: () => ({
    data: classes,
    isPending: false,
    isError: false,
    error: null,
  }),
}));

describe('ClassLegend', () => {
  it('afișează doar clasele vizibile cu culorile primite din useClasses', () => {
    renderWithMantine(<ClassLegend visibleCodes={[3, 6]} />);

    expect(screen.getByText('water')).toBeInTheDocument();
    expect(screen.getByText('gap')).toBeInTheDocument();
    expect(screen.queryByText('wet_soil')).not.toBeInTheDocument();
    expect(screen.getByTestId('class-swatch-3')).toHaveStyle({
      backgroundColor: '#1E88E5',
    });
    expect(screen.getByTestId('class-swatch-6')).toHaveStyle({
      backgroundColor: '#E53935',
    });
  });
});
