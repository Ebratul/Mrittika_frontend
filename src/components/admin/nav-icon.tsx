import type { Icon } from '@phosphor-icons/react';
import {
  BowlFoodIcon,
  CalendarCheckIcon,
  ChartLineUpIcon,
  CookingPotIcon,
  FileTextIcon,
  ForkKnifeIcon,
  GearSixIcon,
  ImagesIcon,
  ListBulletsIcon,
  MapPinAreaIcon,
  MopedIcon,
  ReceiptIcon,
  SlideshowIcon,
  StarIcon,
  StorefrontIcon,
  TagIcon,
  TruckIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react/ssr';

import type { NavItemId } from '@/lib/admin/nav';

const ICONS: Record<NavItemId, Icon> = {
  dashboard: ChartLineUpIcon,
  orders: ReceiptIcon,
  bookings: CalendarCheckIcon,
  customers: UsersThreeIcon,
  kitchen: CookingPotIcon,
  deliveries: TruckIcon,
  products: ForkKnifeIcon,
  categories: TagIcon,
  programMenus: ListBulletsIcon,
  setMenus: BowlFoodIcon,
  reviews: StarIcon,
  heroSlides: SlideshowIcon,
  gallery: ImagesIcon,
  pages: FileTextIcon,
  siteSettings: GearSixIcon,
  businessProfile: StorefrontIcon,
  deliveryZones: MapPinAreaIcon,
  riders: MopedIcon,
};

export function NavIcon({ id, className }: { id: NavItemId; className?: string }) {
  const Glyph = ICONS[id];
  return <Glyph aria-hidden weight="duotone" className={className} />;
}
