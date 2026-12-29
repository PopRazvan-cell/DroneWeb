import { Box } from '@mantine/core';
import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function LoginPage() {
  return (
    <Box p="md">
      <PageHeader title={i18n.pages.login.title} description={i18n.pages.login.description} />
    </Box>
  );
}

export const Component = LoginPage;
