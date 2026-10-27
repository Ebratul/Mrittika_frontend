import { ReviewsScreen } from '@/components/admin/content/reviews-screen';
import { adminMetadata, adminPageLocale } from '@/lib/admin/metadata';

export const generateMetadata = adminMetadata('reviews');

export default async function ReviewsPage(props: { params: Promise<{ locale: string }> }) {
  await adminPageLocale(props);
  return <ReviewsScreen />;
}
