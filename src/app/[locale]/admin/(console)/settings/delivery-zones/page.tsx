import { DeliveryZonesScreen } from '@/components/admin/settings/delivery-zones-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('deliveryZones');

export default async function DeliveryZonesPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <DeliveryZonesScreen />;
}
