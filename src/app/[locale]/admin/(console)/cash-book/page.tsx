import { CashBookScreen } from '@/components/admin/accounts/cash-book-screen';
import { accountsMetadata, dayParam } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('cashBook');

export default async function CashBookPage(props: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await adminPageLocale(props);
  const { date } = await props.searchParams;
  return <CashBookScreen initialDate={dayParam(date)} />;
}
