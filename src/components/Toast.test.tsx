import { notifications } from '@mantine/notifications';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { showToast } from './Toast';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('showToast', () => {
  it('trimite notificarea către Mantine Notifications', () => {
    const showSpy = vi.spyOn(notifications, 'show').mockReturnValue('toast-1');

    const id = showToast({
      title: 'Salvat',
      message: 'Modificările au fost salvate.',
      color: 'green',
    });

    expect(id).toBe('toast-1');
    expect(showSpy).toHaveBeenCalledWith({
      title: 'Salvat',
      message: 'Modificările au fost salvate.',
      color: 'green',
      autoClose: 4000,
    });
  });
});
