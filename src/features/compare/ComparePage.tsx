import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function ComparePage() {
  return (
    <PageHeader title={i18n.pages.compare.title} description={i18n.pages.compare.description} />
  );
}

export const Component = ComparePage;
