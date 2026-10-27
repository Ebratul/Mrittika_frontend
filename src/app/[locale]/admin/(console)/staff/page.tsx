import { StaffScreen } from '@/components/admin/staff/staff-screen';
import { accountsMetadata } from '@/lib/admin/accounts/metadata';
import { adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = accountsMetadata('staff');

export default async function StaffPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <StaffScreen />;
}
