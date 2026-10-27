import { ReportsScreen } from '@/components/admin/reports/reports-screen';
import { accountsMetadata } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('reports');

export default async function ReportsPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <ReportsScreen />;
}
