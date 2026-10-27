import { HeroSlidesScreen } from '@/components/admin/content/hero-slides-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('heroSlides');

export default async function HeroSlidesPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <HeroSlidesScreen />;
}
