import { RiderPayoutsScreen } from '@/components/admin/accounts/rider-payouts-screen';
import { accountsMetadata } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('riderPayouts');

export default async function RiderPayoutsPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <RiderPayoutsScreen />;
}
