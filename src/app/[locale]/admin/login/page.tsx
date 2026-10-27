import { LoginScreen } from '@/components/admin/auth/login-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('login');

export default async function AdminLoginPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <LoginScreen />;
}
