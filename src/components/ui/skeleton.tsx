import { cn } from '@/lib/cn';

/** Decorative: the region that is loading announces itself with aria-busy, not each block. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-sm bg-stone-100', className)} />;
}
