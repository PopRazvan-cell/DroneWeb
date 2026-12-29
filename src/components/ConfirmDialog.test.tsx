import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { i18n } from '@/lib/i18n';
import { renderWithMantine } from '@/test/render';
import { ConfirmDialog } from './ConfirmDialog';

describe('ConfirmDialog', () => {
  it('apelează onConfirm și onCancel din butoanele dialogului', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    renderWithMantine(
      <ConfirmDialog
        opened
        title="Ștergi parcela?"
        message="Acțiunea nu poate fi anulată."
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    const dialog = await waitFor(() => screen.getByRole('dialog'));
    expect(dialog).toHaveTextContent('Ștergi parcela?');
    expect(dialog).toHaveTextContent('Acțiunea nu poate fi anulată.');

    fireEvent.click(within(dialog).getByRole('button', { name: i18n.common.confirm }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(within(dialog).getByRole('button', { name: i18n.common.cancel }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
