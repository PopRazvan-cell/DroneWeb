import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function ReportsPage() {
  return (
    <PageHeader title={i18n.pages.reports.title} description={i18n.pages.reports.description} />
  );
}

export const Component = ReportsPage;
