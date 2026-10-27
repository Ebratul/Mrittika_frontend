import { Routes } from '@/lib/routes';

export const navLinks = [
  { key: 'shop', href: Routes.shop },
  { key: 'dala', href: Routes.dala },
  { key: 'programMenu', href: Routes.programMenu },
  { key: 'setMenu', href: Routes.setMenu },
  { key: 'businessCard', href: Routes.businessCard },
  { key: 'gallery', href: Routes.gallery },
  { key: 'reviews', href: Routes.reviews },
  { key: 'about', href: Routes.about },
] as const;
