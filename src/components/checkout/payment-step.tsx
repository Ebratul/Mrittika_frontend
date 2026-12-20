'use client';

import { useLocale, useTranslations } from 'next-intl';
import { type UseFormReturn, useWatch } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import type { Locale } from '@/i18n/routing';
import {
  type CheckoutInput,
  type CheckoutValues,
  needsTrxId,
  PAYMENT_INTENTS,
} from '@/lib/checkout/schema';
import { type CheckoutSettings, isOffered, merchantNumber } from '@/lib/checkout/settings';
import { cn } from '@/lib/cn';
import { toBanglaDigits } from '@/lib/format';

export function PaymentStep({
  form,
  settings,
}: {
  form: UseFormReturn<CheckoutInput, unknown, CheckoutValues>;
  settings: CheckoutSettings;
}) {
  const t = useTranslations('checkout');
  const locale = useLocale() as Locale;
  const {
    register,
    control,
    formState: { errors },
  } = form;
  const error = (key: string | undefined) => (key ? t(`errors.${key}`) : undefined);
  const selected = useWatch({ control, name: 'paymentIntent' });
  const typesTrxId =
    isOffered(selected, settings) &&
    needsTrxId({ paymentIntent: selected, bkashOnline: settings.bkashOnline });

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-xl font-semibold">{t('payment.heading')}</legend>
        {PAYMENT_INTENTS.map((intent) => {
          const number = merchantNumber(intent, settings);
          const disabled = !isOffered(intent, settings);
          const body =
            intent === 'COD'
              ? t('payment.codBody')
              : intent === 'BKASH' && settings.bkashOnline
                ? t(settings.bkashDemo ? 'payment.bkashDemoBody' : 'payment.bkashOnlineBody')
                : number === null
                  ? t('payment.notSet')
                  : t('payment.manualBody', {
                      number: locale === 'bn' ? toBanglaDigits(number) : number,
                    });
          return (
            <label
              key={intent}
              className={cn(
                'flex min-h-11 cursor-pointer items-start gap-3 rounded-md border bg-surface p-4',
                'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-focus',
                selected === intent ? 'border-primary' : 'border-line-strong',
                disabled && 'cursor-not-allowed opacity-70',
              )}
            >
              <input
                type="radio"
                value={intent}
                disabled={disabled}
                className="mt-1 size-5 accent-primary"
                {...register('paymentIntent')}
              />
              <span className="flex flex-col gap-0.5">
                <span className="font-semibold">{t(`payment.${intent}`)}</span>
                <span className="text-sm text-ink-muted">{body}</span>
              </span>
            </label>
          );
        })}
        {errors.paymentIntent?.message ? (
          <p role="alert" className="text-sm font-medium text-danger">
            {error(errors.paymentIntent.message)}
          </p>
        ) : null}
      </fieldset>

      {typesTrxId ? (
        <Input
          label={t('payment.trxId')}
          hint={t('payment.trxIdHint')}
          autoComplete="off"
          autoCapitalize="characters"
          error={error(errors.trxId?.message)}
          {...register('trxId')}
        />
      ) : null}
    </div>
  );
}
