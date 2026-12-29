import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function FlightUploadPage() {
  return <PageHeader title={i18n.pages.upload.title} description={i18n.pages.upload.description} />;
}

export const Component = FlightUploadPage;
