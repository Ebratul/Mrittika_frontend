import { Skeleton } from '@/components/ui/skeleton';

const CARDS = 6;

/** The listing's shape while the first results load, so nothing jumps when they arrive. */
export function ListingSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10" aria-hidden>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-5 h-10 w-64" />
      <div className="mt-6 flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-11 w-32 shrink-0" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <Skeleton className="h-12 lg:h-80" />
        <div className="grid grid-cols-1 gap-5 lg:gap-6 min-[440px]:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: CARDS }, (_, index) => (
            <div
              key={index}
              className="flex flex-col gap-3 rounded-md border border-line bg-surface p-0"
            >
              <Skeleton className="aspect-[4/3] rounded-b-none" />
              <div className="flex flex-col gap-2 p-4">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-11 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
