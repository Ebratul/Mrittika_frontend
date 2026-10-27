'use client';

import { useSyncExternalStore } from 'react';

const noop = () => () => undefined;

/**
 * False on the server and during hydration, true afterwards. The cart and wishlist live in localStorage, so
 * anything that shows them waits for this to avoid a hydration mismatch.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
