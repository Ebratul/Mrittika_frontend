import { CategoriesScreen } from '@/components/admin/catalog/categories-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('categories');

export default async function CategoriesPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <CategoriesScreen />;
}
