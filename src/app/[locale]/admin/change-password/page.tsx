import { ChangePasswordScreen } from '@/components/admin/auth/change-password-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('changePassword');

export default async function ChangePasswordPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <ChangePasswordScreen />;
}
