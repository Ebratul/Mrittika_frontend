import { ExpensesScreen } from '@/components/admin/accounts/expenses-screen';
import { accountsMetadata } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('expenses');

export default async function ExpensesPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <ExpensesScreen />;
}
