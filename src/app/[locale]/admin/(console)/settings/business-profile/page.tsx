import { BusinessProfileScreen } from '@/components/admin/settings/business-profile-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('businessProfile');

export default async function BusinessProfilePage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <BusinessProfileScreen />;
}
