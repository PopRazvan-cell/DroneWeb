import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function NotFoundPage() {
  return (
    <PageHeader title={i18n.pages.notFound.title} description={i18n.pages.notFound.description} />
  );
}

export const Component = NotFoundPage;
