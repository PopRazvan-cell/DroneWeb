import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function ParcelDetailPage() {
  return (
    <PageHeader
      title={i18n.pages.parcelDetail.title}
      description={i18n.pages.parcelDetail.description}
    />
  );
}

export const Component = ParcelDetailPage;
