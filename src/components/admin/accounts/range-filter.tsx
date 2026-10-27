'use client';

import { useTranslations } from 'next-intl';

import { dhakaDay } from '@/lib/admin/dates';

export const filterClasses =
  'min-h-11 rounded-sm border border-line-strong bg-surface px-3 text-base text-ink focus-visible:border-primary';

/** From and to day fields for a list or report toolbar. */
export function RangeFilter({
  from,
  to,
  onChange,
}: {
  from: string;
  to: string;
  onChange: (range: { from: string; to: string }) => void;
}) {
  const t = useTranslations('adminAccounts.range');
  const today = dhakaDay();
  return (
    <>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        {t('from')}
        <input
          type="date"
          value={from}
          max={to || today}
          onChange={(event) => {
            onChange({ from: event.target.value, to });
          }}
          className={filterClasses}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        {t('to')}
        <input
          type="date"
          value={to}
          min={from || undefined}
          max={today}
          onChange={(event) => {
            onChange({ from, to: event.target.value });
          }}
          className={filterClasses}
        />
      </label>
    </>
  );
}

/** A labelled native select for list toolbars. */
export function FilterSelect({
  label,
  value,
  options,
  allLabel,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  allLabel: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label}
      <select
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className={filterClasses}
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
