import { StockStatementScreen } from '@/components/admin/inventory/stock-statement-screen';
import { accountsMetadata, dayParam } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('stockStatement');

export default async function StockStatementPage(props: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await adminPageLocale(props);
  const { date } = await props.searchParams;
  return <StockStatementScreen initialDate={dayParam(date)} />;
}
