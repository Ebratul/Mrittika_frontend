import { AuditScreen } from '@/components/admin/staff/audit-screen';
import { accountsMetadata } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('audit');

export default async function AuditPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <AuditScreen />;
}
