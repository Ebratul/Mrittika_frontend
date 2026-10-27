import type { Icon } from '@phosphor-icons/react';
import {
  ArrowsClockwiseIcon,
  BookOpenTextIcon,
  BowlFoodIcon,
  CalendarDotsIcon,
  ChartBarIcon,
  ChartLineUpIcon,
  CookingPotIcon,
  FileTextIcon,
  ForkKnifeIcon,
  GearSixIcon,
  HandCoinsIcon,
  ImagesIcon,
  ListBulletsIcon,
  ListMagnifyingGlassIcon,
  MapPinAreaIcon,
  MopedIcon,
  PackageIcon,
  ReceiptIcon,
  ShoppingCartIcon,
  SlideshowIcon,
  StarIcon,
  StorefrontIcon,
  TableIcon,
  TagIcon,
  TruckIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react/ssr';

import type { NavItemId } from '@/lib/admin/nav';

const ICONS: Record<NavItemId, Icon> = {
  dashboard: ChartLineUpIcon,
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
  cashBook: BookOpenTextIcon,
  dailyAccounts: CalendarDotsIcon,
  purchases: ShoppingCartIcon,
  suppliers: TruckIcon,
  expenses: ReceiptIcon,
  recurringExpenses: ArrowsClockwiseIcon,
  riderPayouts: HandCoinsIcon,
  reports: ChartBarIcon,
  stockStatement: TableIcon,
  inventoryItems: PackageIcon,
  consumption: CookingPotIcon,
  staff: UsersThreeIcon,
  audit: ListMagnifyingGlassIcon,
};

export function NavIcon({ id, className }: { id: NavItemId; className?: string }) {
  const Glyph = ICONS[id];
  return <Glyph aria-hidden weight="duotone" className={className} />;
}
