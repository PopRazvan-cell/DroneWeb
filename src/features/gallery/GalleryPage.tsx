import { PageHeader } from '@/components/PageHeader';
import { i18n } from '@/lib/i18n';

export function GalleryPage() {
  return (
    <PageHeader title={i18n.pages.gallery.title} description={i18n.pages.gallery.description} />
  );
}

export const Component = GalleryPage;
