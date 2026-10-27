import { NewProductScreen } from '@/components/admin/catalog/product-editor-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('productNew');

export default async function NewProductPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <NewProductScreen />;
}
