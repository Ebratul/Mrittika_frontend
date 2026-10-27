'use client';

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { IconButton } from '@/components/ui/icon-button';
import { dhakaDay } from '@/lib/admin/dates';

/** The month after (+1) or before (−1) `month` (YYYY-MM). */
export function shiftMonth(month: string, by: number): string {
  const [year = 0, index = 1] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, index - 1 + by, 1));
  return date.toISOString().slice(0, 7);
}

export function MonthSwitcher({
  month,
  onChange,
}: {
  month: string;
  onChange: (month: string) => void;
}) {
  const t = useTranslations('adminAccounts.months');
  const current = dhakaDay().slice(0, 7);
  return (
    <div className="flex flex-wrap items-end gap-2">
      <IconButton
        label={t('previous')}
        icon={<CaretLeftIcon aria-hidden className="size-5" />}
        onClick={() => {
          onChange(shiftMonth(month, -1));
        }}
        className="border border-line-strong"
      />
      <label className="flex flex-col gap-1 text-sm font-semibold">
        {t('month')}
        <input
          type="month"
          value={month}
          max={current}
          onChange={(event) => {
            if (event.target.value) onChange(event.target.value);
          }}
          className="min-h-11 rounded-sm border border-line-strong bg-surface px-3 text-base text-ink focus-visible:border-primary"
        />
      </label>
      <IconButton
        label={t('next')}
        icon={<CaretRightIcon aria-hidden className="size-5" />}
        disabled={month >= current}
        onClick={() => {
          onChange(shiftMonth(month, 1));
        }}
        className="border border-line-strong"
      />
    </div>
  );
}
