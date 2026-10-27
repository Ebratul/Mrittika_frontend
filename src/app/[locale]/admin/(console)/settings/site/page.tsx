import { SiteSettingsScreen } from '@/components/admin/settings/site-settings-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('siteSettings');

export default async function SiteSettingsPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <SiteSettingsScreen />;
}
