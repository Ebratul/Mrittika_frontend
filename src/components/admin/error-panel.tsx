'use client';

import { WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { requestIdOf } from '@/lib/admin/api-errors';

/** A failed load: what happened, the API's request id to quote, and a retry. */
export function ErrorPanel({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const t = useTranslations('adminCommon');
  const requestId = requestIdOf(error);
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-md border border-danger/40 bg-red-50 p-5 text-ink"
    >
      <p className="flex items-center gap-2 font-semibold">
        <WarningCircleIcon aria-hidden weight="duotone" className="size-6 text-danger" />
        {t('loadFailed')}
      </p>
      {requestId ? (
        <p className="text-sm text-ink-muted tabular">{t('reference', { id: requestId })}</p>
      ) : null}
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          {t('retry')}
        </Button>
      ) : null}
    </div>
  );
}
