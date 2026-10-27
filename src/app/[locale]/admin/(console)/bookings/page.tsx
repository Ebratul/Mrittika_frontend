import { BookingsScreen } from '@/components/admin/bookings/bookings-screen';
import { adminPageLocale } from '@/lib/admin/metadata';
import { ordersMetadata } from '@/lib/admin/orders/metadata';

export const generateMetadata = ordersMetadata('bookings');

export default async function BookingsPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <BookingsScreen />;
}
