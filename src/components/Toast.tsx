import { Notifications, notifications } from '@mantine/notifications';

export interface ToastOptions {
  title: string;
  message?: string;
  color?: string;
  autoClose?: number | false;
}

export function showToast({
  title,
  message,
  color = 'blue',
  autoClose = 4000,
}: ToastOptions): string {
  return notifications.show({ title, message, color, autoClose });
}

export function Toast() {
  return <Notifications />;
}
