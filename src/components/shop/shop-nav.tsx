'use client';

import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useTransition,
} from 'react';

import { useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { hrefWith, type ShopFilters, withChange } from '@/lib/shop-filters';

interface ShopNav {
  filters: ShopFilters;
  pathname: string;
  pending: boolean;
  change: (change: Partial<ShopFilters>) => void;
  reset: () => void;
}

const ShopNavContext = createContext<ShopNav | null>(null);

/**
 * Every control writes to the URL and the server renders the new results. A push, not a replace, so the back
 * button undoes the last filter; the transition keeps the old results on screen, dimmed, until the new ones land.
 */
export function ShopNavProvider({
  filters,
  pathname,
  children,
}: {
  filters: ShopFilters;
  pathname: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Two quick changes must not overwrite each other: the second builds on the first even before the server has
  // rendered it. A new render from the server (back button, a link) resets it.
  const latest = useRef(filters);
  useEffect(() => {
    latest.current = filters;
  }, [filters]);
  const go = useCallback(
    (next: ShopFilters) => {
      latest.current = next;
      startTransition(() => {
        router.push(hrefWith(pathname, next), { scroll: false });
      });
    },
    [router, pathname],
  );
  const value = useMemo<ShopNav>(
    () => ({
      filters,
      pathname,
      pending,
      change: (change) => {
        go(withChange(latest.current, change));
      },
      reset: () => {
        go({
          ...withChange(latest.current, {
            inStock: false,
            hot: false,
            persons: null,
            priceMin: null,
            priceMax: null,
          }),
        });
      },
    }),
    [filters, pathname, pending, go],
  );
  return <ShopNavContext value={value}>{children}</ShopNavContext>;
}

export function useShopNav(): ShopNav {
  const nav = use(ShopNavContext);
  if (!nav) throw new Error('useShopNav must be used inside <ShopNavProvider>');
  return nav;
}

/** Dims the results while the next page renders, and tells assistive tech they are being replaced. */
export function ResultsFrame({ children }: { children: ReactNode }) {
  const { pending } = useShopNav();
  return (
    <div
      aria-busy={pending}
      className={cn('transition-opacity duration-200 ease-calm', pending && 'opacity-50')}
    >
      {children}
    </div>
  );
}
