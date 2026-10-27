'use client';

import { useTranslations } from 'next-intl';
import type { UseFormReturn } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import { Link } from '@/i18n/navigation';
import type { CheckoutInput, CheckoutValues } from '@/lib/checkout/schema';
import { Routes } from '@/lib/routes';

export function ContactStep({
  form,
  signedIn,
}: {
  form: UseFormReturn<CheckoutInput, unknown, CheckoutValues>;
  signedIn: boolean;
}) {
  const t = useTranslations('checkout');
  const {
    register,
    formState: { errors },
  } = form;
  const error = (key: string | undefined) => (key ? t(`errors.${key}`) : undefined);

  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-2 text-xl font-semibold">{t('contact.heading')}</legend>
      <Input
        label={t('contact.name')}
        autoComplete="name"
        error={error(errors.name?.message)}
        {...register('name')}
      />
      <Input
        label={t('contact.phone')}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        error={error(errors.phone?.message)}
        {...register('phone')}
      />
      {signedIn ? null : (
        <p className="text-sm text-ink-muted">
          {t('contact.haveAccount')}{' '}
          <Link href={Routes.account} className="font-semibold text-primary hover:underline">
            {t('contact.signIn')}
          </Link>
        </p>
      )}
    </fieldset>
  );
}
