import { CustomersScreen } from '@/components/admin/customers/customers-screen';
import { adminPageLocale } from '@/lib/admin/metadata';
import { ordersMetadata } from '@/lib/admin/orders/metadata';

export const generateMetadata = ordersMetadata('customers');

export default async function CustomersPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <CustomersScreen />;
}
