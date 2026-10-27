'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { type UseFormReturn, useWatch } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { Locale } from '@/i18n/routing';
import type { Customer } from '@/lib/account/session';
import { useDeliveryZones } from '@/lib/checkout/queries';
import type { CheckoutInput, CheckoutValues } from '@/lib/checkout/schema';
import type { CheckoutSettings } from '@/lib/checkout/settings';
import { buildSlotDays, toScheduledAt } from '@/lib/checkout/slots';

const TAG: Record<Locale, string> = { bn: 'bn-BD', en: 'en-GB' };

export function DeliveryStep({
  form,
  settings,
  addresses,
}: {
  form: UseFormReturn<CheckoutInput, unknown, CheckoutValues>;
  settings: CheckoutSettings;
  addresses: Customer['addresses'];
}) {
  const t = useTranslations('checkout');
  const locale = useLocale() as Locale;
  const zones = useDeliveryZones(locale);
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = form;
  const error = (key: string | undefined) => (key ? t(`errors.${key}`) : undefined);

  const { minLeadHours, sameDayAllowed } = settings;
  const days = useMemo(
    () => buildSlotDays(new Date(), { minLeadHours, sameDayAllowed }),
    [minLeadHours, sameDayAllowed],
  );
  const date = useWatch({ control, name: 'date' });
  const times = days.find((day) => day.date === date)?.times ?? [];

  const dateLabel = new Intl.DateTimeFormat(TAG[locale], {
    timeZone: 'Asia/Dhaka',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  // bn-BD would print "PM"; the day period reads naturally in Bangla ("৯:০০ রাত্রি").
  const timeLabel = new Intl.DateTimeFormat(TAG[locale], {
    timeZone: 'Asia/Dhaka',
    hour: 'numeric',
    minute: '2-digit',
    ...(locale === 'bn' ? { dayPeriod: 'short' as const } : {}),
  });

  const dateField = register('date');

  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-2 text-xl font-semibold">{t('delivery.heading')}</legend>

      {addresses.length > 0 ? (
        <Select
          label={t('delivery.savedAddress')}
          placeholder={t('delivery.savedAddressPlaceholder')}
          defaultValue=""
          options={addresses.map((saved) => ({
            value: saved.id,
            label: [saved.label, saved.addressLine].filter(Boolean).join(' — '),
          }))}
          onChange={(event) => {
            const saved = addresses.find((option) => option.id === event.target.value);
            if (!saved) return;
            setValue('zoneId', saved.zone.id, { shouldValidate: true });
            setValue('address', saved.addressLine, { shouldValidate: true });
            setValue('landmark', saved.landmark ?? '');
          }}
        />
      ) : null}

      <Select
        label={t('delivery.zone')}
        hint={zones.isError ? t('delivery.zonesFailed') : t('delivery.zoneHint')}
        placeholder={t('delivery.zonePlaceholder')}
        disabled={zones.isPending}
        error={error(errors.zoneId?.message)}
        options={(zones.data ?? []).map((zone) => ({ value: zone.id, label: zone.name }))}
        {...register('zoneId')}
      />
      <Textarea
        label={t('delivery.address')}
        hint={t('delivery.addressHint')}
        autoComplete="street-address"
        rows={2}
        error={error(errors.address?.message)}
        {...register('address')}
      />
      <Input
        label={t('delivery.landmark')}
        error={error(errors.landmark?.message)}
        {...register('landmark')}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={t('delivery.date')}
          placeholder={t('delivery.datePlaceholder')}
          error={error(errors.date?.message)}
          options={days.map((day) => ({
            value: day.date,
            label: dateLabel.format(new Date(toScheduledAt(day.date, '12:00'))),
          }))}
          {...dateField}
          onChange={(event) => {
            void dateField.onChange(event);
            const next = days.find((day) => day.date === event.target.value);
            if (!next?.times.includes(form.getValues('time'))) setValue('time', '');
          }}
        />
        <Select
          label={t('delivery.time')}
          placeholder={t('delivery.timePlaceholder')}
          disabled={times.length === 0}
          error={error(errors.time?.message)}
          options={times.map((time) => ({
            value: time,
            label: timeLabel.format(new Date(toScheduledAt(date, time))),
          }))}
          {...register('time')}
        />
      </div>
      <p className="text-sm text-ink-muted">
        {t('delivery.leadNote', { hours: minLeadHours })}
        {sameDayAllowed ? null : ` ${t('delivery.sameDayOff')}`}
      </p>

      <Textarea
        label={t('delivery.notes')}
        rows={2}
        error={error(errors.notes?.message)}
        {...register('notes')}
      />
    </fieldset>
  );
}
