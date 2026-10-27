import { GalleryScreen } from '@/components/admin/content/gallery-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('gallery');

export default async function GalleryPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <GalleryScreen />;
}
