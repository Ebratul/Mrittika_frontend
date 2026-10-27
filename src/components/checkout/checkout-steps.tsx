'use client';

import { CheckIcon } from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { CHECKOUT_STEPS, type CheckoutStep } from '@/lib/checkout/schema';
import { cn } from '@/lib/cn';
import { toBanglaDigits } from '@/lib/format';
import { Routes } from '@/lib/routes';

/** The four steps; finished ones link back, later ones are plain text until reached. */
export function CheckoutSteps({ current }: { current: CheckoutStep }) {
  const t = useTranslations('checkout.steps');
  const locale = useLocale() as Locale;
  const currentIndex = CHECKOUT_STEPS.indexOf(current);
  const digit = (value: number) => (locale === 'bn' ? toBanglaDigits(value) : String(value));

  return (
    <nav aria-label={t('label')}>
      <ol className="grid grid-cols-4 gap-2">
        {CHECKOUT_STEPS.map((step, index) => {
          const done = index < currentIndex;
          const body = (
            <>
              <span
                aria-hidden
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular',
                  index === currentIndex && 'bg-primary text-on-primary',
                  done && 'bg-tint text-primary',
                  index > currentIndex && 'border border-line-strong text-ink-muted',
                )}
              >
                {done ? <CheckIcon weight="bold" className="size-4" /> : digit(index + 1)}
              </span>
              <span className="text-xs font-semibold sm:text-sm">{t(step)}</span>
            </>
          );
          const classes =
            'flex min-h-11 flex-col items-center gap-1 rounded-sm text-center sm:flex-row sm:gap-2 sm:text-left';
          return (
            <li key={step} aria-current={index === currentIndex ? 'step' : undefined}>
              {done ? (
                <Link
                  href={Routes.checkoutStep(step)}
                  className={cn(classes, 'hover:text-primary')}
                >
                  {body}
                </Link>
              ) : (
                <span className={cn(classes, index > currentIndex && 'text-ink-muted')}>
                  {body}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
