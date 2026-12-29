import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function AnalysesPage() {
  return (
    <PageHeader title={i18n.pages.analyses.title} description={i18n.pages.analyses.description} />
  );
}

export const Component = AnalysesPage;
