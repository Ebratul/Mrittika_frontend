import { ProgramMenusScreen } from '@/components/admin/catalog/program-menus-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('programMenus');

export default async function ProgramMenusPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <ProgramMenusScreen />;
}
