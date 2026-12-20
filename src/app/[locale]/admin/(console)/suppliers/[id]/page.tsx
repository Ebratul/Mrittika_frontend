import { notFound } from 'next/navigation';

import { SupplierLedgerScreen } from '@/components/admin/accounts/supplier-ledger-screen';
import { accountsMetadata } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const generateMetadata = accountsMetadata('suppliers');

export default async function SupplierLedgerPage(props: {
  params: Promise<{ locale: string; id: string }>;
}) {
  await adminPageLocale(props);
  const { id } = await props.params;
  if (!UUID.test(id)) notFound();
  return <SupplierLedgerScreen supplierId={id} />;
}
