import { DailyAccountsScreen } from '@/components/admin/accounts/daily-accounts-screen';
import { accountsMetadata, monthParam } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('dailyAccounts');

export default async function DailyAccountsPage(props: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await adminPageLocale(props);
  const { month } = await props.searchParams;
  return <DailyAccountsScreen initialMonth={monthParam(month)} />;
}
