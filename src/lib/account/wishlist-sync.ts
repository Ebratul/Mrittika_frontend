'use client';

import type { Locale } from '@/i18n/routing';
import { browserApi } from '@/lib/api/browser';
import { unwrap } from '@/lib/api/errors';
import { toPaisa } from '@/lib/format';
import { useWishlist, type WishlistItem } from '@/lib/wishlist';

import { hasSignedInHint } from './session';

const MERGE_LIMIT = 100;

interface ServerWishlistProduct {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string | null;
  image: { url: string } | null;
  priceFrom: string | null;
}

export function toWishlistItem(product: ServerWishlistProduct): WishlistItem {
  return {
    productId: product.id,
    slug: product.slug,
    nameBn: product.nameBn,
    nameEn: product.nameEn,
    imageUrl: product.image?.url ?? null,
    priceFromPaisa: product.priceFrom === null ? null : toPaisa(product.priceFrom),
  };
}

let applyingServerList = false;

/** The account's list becomes this device's list; the store change it causes is not sent back. */
function replaceLocal(products: readonly ServerWishlistProduct[]): void {
  applyingServerList = true;
  try {
    useWishlist.setState({ items: products.map(toWishlistItem) });
  } finally {
    applyingServerList = false;
  }
}

/** Right after sign-in: the products saved on this device join the account's list, which then comes back. */
export async function mergeWishlist(locale: Locale) {
  const productIds = useWishlist
    .getState()
    .items.map((item) => item.productId)
    .slice(0, MERGE_LIMIT);
  const merged = unwrap(
    await browserApi.POST('/api/v1/customers/me/wishlist/merge', {
      params: { query: { locale } },
      body: { productIds },
    }),
  );
  replaceLocal(merged);
  return merged;
}

export async function fetchServerWishlist(locale: Locale, signal?: AbortSignal) {
  const list = unwrap(
    await browserApi.GET('/api/v1/customers/me/wishlist', {
      params: { query: { locale } },
      signal,
    }),
  );
  replaceLocal(list);
  return list;
}

/** While signed in, every heart tap is mirrored to the account; failures leave the device list as it is. */
export function subscribeWishlistToAccount(): () => void {
  return useWishlist.subscribe((state, previous) => {
    if (applyingServerList || !hasSignedInHint()) return;
    const before = new Set(previous.items.map((item) => item.productId));
    const after = new Set(state.items.map((item) => item.productId));
    for (const productId of after) {
      if (!before.has(productId))
        void browserApi
          .PUT('/api/v1/customers/me/wishlist/{productId}', {
            params: { path: { productId } },
          })
          .catch(() => undefined);
    }
    for (const productId of before) {
      if (!after.has(productId))
        void browserApi
          .DELETE('/api/v1/customers/me/wishlist/{productId}', {
            params: { path: { productId } },
          })
          .catch(() => undefined);
    }
  });
}
