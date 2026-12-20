import { KitchenScreen } from '@/components/admin/kitchen/kitchen-screen';
import { adminPageLocale } from '@/lib/admin/metadata';
import { ordersMetadata } from '@/lib/admin/orders/metadata';

export const generateMetadata = ordersMetadata('kitchen');

export default async function KitchenPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <KitchenScreen />;
}
