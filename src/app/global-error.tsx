'use client';

import '@/styles/globals.css';

import { createTranslator } from 'next-intl';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

import bnSite from '../../messages/bn/site.json';
import enSite from '../../messages/en/site.json';
import { anekBangla, fraunces, manrope, tiroBangla } from './fonts';

const COPY = [
  { locale: 'bn', messages: bnSite },
  { locale: 'en', messages: enSite },
] as const;

/**
 * Replaces the root layout when it fails, so the locale and its providers are gone: both languages are shown
 * at once, read straight from the message files.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const copy = COPY.map(({ locale, messages }) => ({
    locale,
    errors: createTranslator({ locale, messages, namespace: 'errors' }),
    common: createTranslator({ locale, messages, namespace: 'common' }),
  }));
  return (
    <html
      lang="bn"
      className={cn(fraunces.variable, manrope.variable, tiroBangla.variable, anekBangla.variable)}
    >
      <body className="flex min-h-dvh flex-col">
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center gap-8 px-4 py-20 sm:px-6">
          {copy.map(({ locale, errors }) => (
            <section key={locale} lang={locale} className="flex flex-col gap-3">
              <h1 className="text-3xl font-semibold sm:text-4xl">{errors('errorTitle')}</h1>
              <p className="max-w-prose text-lg text-ink-muted">{errors('errorBody')}</p>
              {error.digest ? (
                <p className="text-sm text-ink-muted tabular">
                  {errors('reference', { id: error.digest })}
                </p>
              ) : null}
            </section>
          ))}
          <Button size="lg" onClick={reset}>
            {copy.map(({ locale, common }, index) => (
              <span key={locale} lang={locale}>
                {index > 0 ? ' / ' : null}
                {common('retry')}
              </span>
            ))}
          </Button>
        </main>
      </body>
    </html>
  );
}
