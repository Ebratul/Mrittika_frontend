import { RidersScreen } from '@/components/admin/settings/riders-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('riders');

export default async function RidersPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <RidersScreen />;
}
