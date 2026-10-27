import { ConsumptionScreen } from '@/components/admin/inventory/consumption-screen';
import { accountsMetadata } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('consumption');

export default async function ConsumptionPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <ConsumptionScreen />;
}
