import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { i18n } from '@/lib/i18n';
import { renderWithMantine } from '@/test/render';
import { FarmSelector } from './FarmSelector';

const farms = [
  { value: 'farm-1', label: 'Ferma Bărăgan' },
  { value: 'farm-2', label: 'Ferma Câmpia Sud' },
];

describe('FarmSelector', () => {
  it('afișează ferma selectată și anunță schimbarea', async () => {
    const onChange = vi.fn();

    renderWithMantine(<FarmSelector farms={farms} value="farm-1" onChange={onChange} />);

    const input = screen.getByPlaceholderText(i18n.layout.farmSelectorPlaceholder);
    expect(input).toHaveAttribute('aria-label', i18n.layout.farmSelectorLabel);
    expect(input).toHaveValue('Ferma Bărăgan');

    fireEvent.click(input);
    const option = await waitFor(() => screen.getByRole('option', { name: 'Ferma Câmpia Sud' }));
    fireEvent.click(option);

    expect(onChange).toHaveBeenCalledWith('farm-2');
  });

  it('poate fi dezactivat cât timp fermele se încarcă', () => {
    renderWithMantine(<FarmSelector farms={[]} value={null} onChange={vi.fn()} disabled />);

    expect(screen.getByPlaceholderText(i18n.layout.farmSelectorPlaceholder)).toBeDisabled();
  });
});
