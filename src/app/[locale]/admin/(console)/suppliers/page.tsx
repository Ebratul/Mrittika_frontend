import { SuppliersScreen } from '@/components/admin/accounts/suppliers-screen';
import { accountsMetadata } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('suppliers');

export default async function SuppliersPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <SuppliersScreen />;
}
