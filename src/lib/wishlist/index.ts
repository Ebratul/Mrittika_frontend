'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Enough to show the saved item without another request; the product id is what an account sync sends. */
export interface WishlistItem {
  productId: string;
  slug: string;
  nameBn: string;
  nameEn: string | null;
  imageUrl: string | null;
  priceFromPaisa: number | null;
}

interface WishlistState {
  items: WishlistItem[];
  toggle: (item: WishlistItem) => void;
  remove: (productId: string) => void;
}

const WISHLIST_VERSION = 1;

export const useWishlist = create<WishlistState>()(
  persist(
    (set) => ({
      items: [],
      toggle: (item) => {
        set(({ items }) => ({
          items: items.some((saved) => saved.productId === item.productId)
            ? items.filter((saved) => saved.productId !== item.productId)
            : [item, ...items],
        }));
      },
      remove: (productId) => {
        set(({ items }) => ({ items: items.filter((saved) => saved.productId !== productId) }));
      },
    }),
    {
      name: 'mcs-wishlist',
      version: WISHLIST_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ items }) => ({ items }),
      migrate: () => ({ items: [] }),
    },
  ),
);

export function selectWishlistIds({ items }: Pick<WishlistState, 'items'>): string[] {
  return items.map((item) => item.productId);
}
