'use client';

import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { Skeleton } from '@/components/ui/skeleton';
import { errorKind } from '@/lib/admin/api-errors';

import { ErrorPanel } from './error-panel';
import { ForbiddenState } from './forbidden-state';

interface QueryStateProps<T> {
  query: UseQueryResult<T>;
  children: (data: T) => ReactNode;
  /** Shown while the first answer loads; a few grey bars by default. */
  fallback?: ReactNode;
}

/** Loading, 403 and failure handled the same way on every admin screen; the children get the data. */
export function QueryState<T>({ query, children, fallback }: QueryStateProps<T>) {
  if (query.isPending)
    return (
      <div aria-busy="true" className="flex flex-col gap-3">
        {fallback ?? (
          <>
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-2/3" />
          </>
        )}
      </div>
    );
  if (query.isError) {
    if (errorKind(query.error) === 'forbidden') return <ForbiddenState />;
    return (
      <ErrorPanel
        error={query.error}
        onRetry={() => {
          void query.refetch();
        }}
      />
    );
  }
  return <>{children(query.data)}</>;
}
