import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function ParcelImportPage() {
  return (
    <PageHeader
      title={i18n.pages.parcelImport.title}
      description={i18n.pages.parcelImport.description}
    />
  );
}

export const Component = ParcelImportPage;
