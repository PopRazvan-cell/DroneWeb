import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function ParcelsPage() {
  return (
    <PageHeader title={i18n.pages.parcels.title} description={i18n.pages.parcels.description} />
  );
}

export const Component = ParcelsPage;
