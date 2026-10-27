import { RiderScreen } from '@/components/admin/rider/rider-screen';
import { adminPageLocale } from '@/lib/admin/metadata';
import { ordersMetadata } from '@/lib/admin/orders/metadata';

export const generateMetadata = ordersMetadata('rider');

export default async function RiderPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <RiderScreen />;
}
