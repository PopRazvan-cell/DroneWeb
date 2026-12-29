import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function FlightsPage() {
  return (
    <PageHeader title={i18n.pages.flights.title} description={i18n.pages.flights.description} />
  );
}

export const Component = FlightsPage;
