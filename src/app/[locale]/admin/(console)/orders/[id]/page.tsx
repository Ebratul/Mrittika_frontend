import { OrderDetailScreen } from '@/components/admin/orders/order-detail-screen';
import { adminPageLocale } from '@/lib/admin/metadata';
import { ordersMetadata } from '@/lib/admin/orders/metadata';

export const generateMetadata = ordersMetadata('order');

export default async function OrderPage(props: {
  params: Promise<{ locale: string; id: string }>;
}) {
  await adminPageLocale(props);
  const { id } = await props.params;
  return <OrderDetailScreen id={id} />;
}
