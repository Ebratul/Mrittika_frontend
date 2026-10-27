'use client';

import { WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api/errors';

/** The request id lets the owner find the failing request in the API's logs when a customer calls. */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('errors');
  const common = useTranslations('common');
  const reference = error instanceof ApiError ? error.requestId : (error.digest ?? null);
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-start gap-5 px-4 py-20 sm:px-6 lg:py-28">
      <WarningCircleIcon aria-hidden weight="duotone" className="size-12 text-danger" />
      <h1 className="text-3xl font-semibold sm:text-4xl">{t('errorTitle')}</h1>
      <p className="max-w-prose text-lg text-ink-muted">{t('errorBody')}</p>
      {reference ? (
        <p className="text-sm text-ink-muted tabular">{t('reference', { id: reference })}</p>
      ) : null}
      <Button size="lg" onClick={reset}>
        {common('retry')}
      </Button>
    </section>
  );
}
