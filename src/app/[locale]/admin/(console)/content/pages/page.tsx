import { PagesScreen } from '@/components/admin/content/pages-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('pages');

export default async function ContentPagesPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <PagesScreen />;
}
