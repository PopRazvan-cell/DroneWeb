import { Alert, Text } from '@mantine/core';
import { ApiError, NetworkError } from '@/api/client';
import { i18n } from '@/lib/i18n';

export interface ErrorDisplay {
  title: string;
  detail: string;
}

export function getErrorDisplay(error: unknown): ErrorDisplay {
  if (error instanceof ApiError) {
    return { title: error.title, detail: error.detail };
  }

  if (error instanceof NetworkError) {
    return { title: i18n.errors.networkTitle, detail: error.message };
  }

  if (error instanceof Error) {
    return { title: i18n.errors.unexpectedTitle, detail: error.message };
  }

  return {
    title: i18n.errors.unexpectedTitle,
    detail: i18n.errors.boundaryDescription,
  };
}

export function ErrorState({ error }: { error: unknown }) {
  const { title, detail } = getErrorDisplay(error);

  return (
    <Alert color="red" variant="light" title={title} role="alert">
      <Text size="sm">{detail}</Text>
    </Alert>
  );
}
