import { InventoryItemsScreen } from '@/components/admin/inventory/inventory-items-screen';
import { accountsMetadata } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('inventoryItems');

export default async function InventoryItemsPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <InventoryItemsScreen />;
}
