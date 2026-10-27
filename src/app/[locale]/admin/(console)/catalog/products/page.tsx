import { ProductsScreen } from '@/components/admin/catalog/products-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('products');

export default async function ProductsPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <ProductsScreen />;
}
