import { Routes } from '@/lib/routes';

/**
 * Program and set menus are categories in the admin, but they are booked and priced differently, so their
 * links go to their own pages instead of a product grid.
 */
const OWN_PAGES: Record<string, string> = {
  'program-menu': Routes.programMenu,
  'set-menu': Routes.setMenu,
};

export function categoryHref(slug: string): string {
  return ownPageFor(slug) ?? Routes.category(slug);
}

export function ownPageFor(slug: string): string | null {
  // Own keys only: a slug like `constructor` must not find Object.prototype.
  return Object.hasOwn(OWN_PAGES, slug) ? (OWN_PAGES[slug] ?? null) : null;
}
