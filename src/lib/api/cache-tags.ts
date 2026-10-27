/** The backend's cache tags (X-Cache-Tags); server fetches carry the same names so a bump revalidates them. */
export const CacheTag = {
  Categories: 'categories',
  Products: 'products',
  Menus: 'menus',
  Content: 'content',
  Settings: 'settings',
} as const;
export type CacheTag = (typeof CacheTag)[keyof typeof CacheTag] | `product:${string}`;
