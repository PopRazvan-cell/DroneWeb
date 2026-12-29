import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function FarmMapPage() {
  return (
    <PageHeader title={i18n.pages.farmMap.title} description={i18n.pages.farmMap.description} />
  );
}

export const Component = FarmMapPage;
