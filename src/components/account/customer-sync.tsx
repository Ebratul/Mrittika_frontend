'use client';

import { useEffect } from 'react';

import { subscribeWishlistToAccount } from '@/lib/account/wishlist-sync';

/** Mounted once in the header: mirrors wishlist changes to the account while this browser is signed in. */
export function CustomerSync() {
  useEffect(() => subscribeWishlistToAccount(), []);
  return null;
}
