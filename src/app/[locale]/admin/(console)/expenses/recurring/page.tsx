import { RecurringExpensesScreen } from '@/components/admin/accounts/recurring-expenses-screen';
import { accountsMetadata } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('recurringExpenses');

export default async function RecurringExpensesPage(props: {
  params: Promise<{ locale: string }>;
}) {
  await adminPageLocale(props);
  return <RecurringExpensesScreen />;
}
