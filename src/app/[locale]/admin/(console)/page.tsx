import { DashboardScreen } from '@/components/admin/dashboard/dashboard-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('dashboard');

export default async function AdminDashboardPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <DashboardScreen />;
}
