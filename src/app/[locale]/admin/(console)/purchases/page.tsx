import { PurchasesScreen } from '@/components/admin/accounts/purchases-screen';
import { accountsMetadata } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('purchases');

export default async function PurchasesPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <PurchasesScreen />;
}
