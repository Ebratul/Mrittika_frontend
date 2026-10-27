import { AlbumScreen } from '@/components/admin/content/album-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('album');

export default async function AlbumPage(props: {
  params: Promise<{ locale: string; id: string }>;
}) {
  await adminPageLocale(props);
  const { id } = await props.params;
  return <AlbumScreen id={id} />;
}
