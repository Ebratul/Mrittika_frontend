import { EditProductScreen } from '@/components/admin/catalog/product-editor-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('productEdit');

export default async function EditProductPage(props: {
  params: Promise<{ locale: string; id: string }>;
}) {
  await adminPageLocale(props);
  const { id } = await props.params;
  return <EditProductScreen id={id} />;
}
