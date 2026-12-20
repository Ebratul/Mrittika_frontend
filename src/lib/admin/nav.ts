import { hasPermissions, type StaffPermission } from './permissions';

export const NAV_GROUPS = [
  'overview',
  'sales',
  'kitchen',
  'accounts',
  'content',
  'settings',
] as const;
export type NavGroupId = (typeof NAV_GROUPS)[number];

export const NAV_ITEM_IDS = [
  'dashboard',
  'orders',
  'bookings',
  'customers',
  'kitchen',
  'deliveries',
  'products',
  'categories',
  'programMenus',
  'setMenus',
  'reviews',
  'heroSlides',
  'gallery',
  'pages',
  'siteSettings',
  'businessProfile',
  'deliveryZones',
  'riders',
] as const;
export type NavItemId = (typeof NAV_ITEM_IDS)[number];

export interface NavItem {
  id: NavItemId;
  /** Without the locale prefix. */
  href: string;
  group: NavGroupId;
  /** What the API requires for the page's main list; absent means any signed-in staff member. */
  permission?: StaffPermission;
}

/** Only pages that exist are listed; a group without items is not shown. */
export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'dashboard', href: '/admin', group: 'overview' },
  { id: 'orders', href: '/admin/orders', group: 'sales', permission: 'orders:read' },
  { id: 'bookings', href: '/admin/bookings', group: 'sales', permission: 'bookings:read' },
  { id: 'customers', href: '/admin/customers', group: 'sales', permission: 'customers:read' },
  { id: 'kitchen', href: '/admin/kitchen', group: 'kitchen', permission: 'orders:read:today' },
  { id: 'deliveries', href: '/admin/rider', group: 'kitchen', permission: 'deliveries:own' },
  {
    id: 'products',
    href: '/admin/catalog/products',
    group: 'content',
    permission: 'catalog:write',
  },
  {
    id: 'categories',
    href: '/admin/catalog/categories',
    group: 'content',
    permission: 'catalog:write',
  },
  {
    id: 'programMenus',
    href: '/admin/catalog/program-menus',
    group: 'content',
    permission: 'menus:write',
  },
  { id: 'setMenus', href: '/admin/catalog/set-menus', group: 'content', permission: 'menus:write' },
  { id: 'reviews', href: '/admin/content/reviews', group: 'content', permission: 'content:write' },
  {
    id: 'heroSlides',
    href: '/admin/content/hero-slides',
    group: 'content',
    permission: 'content:write',
  },
  { id: 'gallery', href: '/admin/content/gallery', group: 'content', permission: 'content:write' },
  { id: 'pages', href: '/admin/content/pages', group: 'content', permission: 'content:write' },
  {
    id: 'siteSettings',
    href: '/admin/settings/site',
    group: 'settings',
    permission: 'settings:manage',
  },
  {
    id: 'businessProfile',
    href: '/admin/settings/business-profile',
    group: 'settings',
    permission: 'settings:manage',
  },
  {
    id: 'deliveryZones',
    href: '/admin/settings/delivery-zones',
    group: 'settings',
    permission: 'zones:write',
  },
  { id: 'riders', href: '/admin/settings/riders', group: 'settings', permission: 'riders:write' },
];

export interface NavSection {
  group: NavGroupId;
  items: NavItem[];
}

/** The sidebar for a set of permissions: items the role may open, in group order, empty groups dropped. */
export function navFor(permissions: readonly string[]): NavSection[] {
  return NAV_GROUPS.map((group) => ({
    group,
    items: NAV_ITEMS.filter(
      (item) => item.group === group && hasPermissions(permissions, item.permission),
    ),
  })).filter((section) => section.items.length > 0);
}

/** The nav item a path belongs to (the longest matching href), with or without a locale prefix. */
export function navItemFor(pathname: string): NavItem | null {
  const path = pathname.replace(/^\/(bn|en)(?=\/)/, '').replace(/\/$/, '') || '/';
  let best: NavItem | null = null;
  for (const item of NAV_ITEMS) {
    const matches = path === item.href || path.startsWith(`${item.href}/`);
    if (matches && (!best || item.href.length > best.href.length)) best = item;
  }
  return best;
}
