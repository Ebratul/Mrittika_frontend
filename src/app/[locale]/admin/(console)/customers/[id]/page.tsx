import { CustomerDetailScreen } from '@/components/admin/customers/customer-detail-screen';
import { adminPageLocale } from '@/lib/admin/metadata';
import { ordersMetadata } from '@/lib/admin/orders/metadata';

export const generateMetadata = ordersMetadata('customer');

export default async function CustomerPage(props: {
  params: Promise<{ locale: string; id: string }>;
}) {
  await adminPageLocale(props);
  const { id } = await props.params;
  return <CustomerDetailScreen id={id} />;
}
