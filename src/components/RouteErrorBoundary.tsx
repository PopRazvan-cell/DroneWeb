import { Container, Stack, Text, Title } from '@mantine/core';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { ErrorState } from '@/components/ErrorState';
import { i18n } from '@/lib/i18n';

export function RouteErrorBoundary() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}`.trim() : null;

  return (
    <Container size="sm" py="xl">
      <Stack gap="sm">
        <Title order={2}>{i18n.errors.routeTitle}</Title>
        {isRouteErrorResponse(error) ? (
          <Text role="alert">{status}</Text>
        ) : (
          <ErrorState error={error} />
        )}
      </Stack>
    </Container>
  );
}
