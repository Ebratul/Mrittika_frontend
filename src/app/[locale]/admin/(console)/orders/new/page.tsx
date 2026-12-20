import { NewOrderScreen } from '@/components/admin/orders/new-order-screen';
import { adminPageLocale } from '@/lib/admin/metadata';
import { ordersMetadata } from '@/lib/admin/orders/metadata';

export const generateMetadata = ordersMetadata('newOrder');

export default async function NewOrderPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <NewOrderScreen />;
}
