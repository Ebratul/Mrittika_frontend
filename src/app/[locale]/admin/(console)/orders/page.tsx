import { OrdersScreen } from '@/components/admin/orders/orders-screen';
import { adminPageLocale } from '@/lib/admin/metadata';
import { ordersMetadata } from '@/lib/admin/orders/metadata';

export const generateMetadata = ordersMetadata('orders');

export default async function OrdersPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <OrdersScreen />;
}
