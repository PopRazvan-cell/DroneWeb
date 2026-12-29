import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function PlannerPage() {
  return (
    <PageHeader title={i18n.pages.planner.title} description={i18n.pages.planner.description} />
  );
}

export const Component = PlannerPage;
