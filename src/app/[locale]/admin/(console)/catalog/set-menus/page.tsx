import { SetMenusScreen } from '@/components/admin/catalog/set-menus-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('setMenus');

export default async function SetMenusPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <SetMenusScreen />;
}
