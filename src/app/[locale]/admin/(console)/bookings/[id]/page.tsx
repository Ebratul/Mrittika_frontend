import { BookingDetailScreen } from '@/components/admin/bookings/booking-detail-screen';
import { adminPageLocale } from '@/lib/admin/metadata';
import { ordersMetadata } from '@/lib/admin/orders/metadata';

export const generateMetadata = ordersMetadata('booking');

export default async function BookingPage(props: {
  params: Promise<{ locale: string; id: string }>;
}) {
  await adminPageLocale(props);
  const { id } = await props.params;
  return <BookingDetailScreen id={id} />;
}
