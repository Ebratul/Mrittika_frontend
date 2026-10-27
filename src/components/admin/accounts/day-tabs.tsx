'use client';

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { IconButton } from '@/components/ui/icon-button';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { dhakaDay, shiftDay } from '@/lib/admin/dates';
import { cn } from '@/lib/cn';
import { toBanglaDigits } from '@/lib/format';

/** "17.10.26", the way the owner names each sheet tab. */
function sheetName(day: string, banglaDigits: boolean): string {
  const [year = '', month = '', date = ''] = day.split('-');
  const name = `${date}.${month}.${year.slice(2)}`;
  return banglaDigits ? toBanglaDigits(name) : name;
}

/**
 * Day switcher styled like the workbook's sheet tabs: a week of days around the open one, arrows for one day back
 * or forward, and a date field to jump. Days after today are not offered.
 */
export function DayTabs({ day, onChange }: { day: string; onChange: (day: string) => void }) {
  const t = useTranslations('adminAccounts.days');
  const { locale } = useAmounts();
  const today = dhakaDay();
  const days = Array.from({ length: 7 }, (_, index) => shiftDay(day, index - 3)).filter(
    (candidate) => candidate <= today,
  );
  return (
    <div className="flex flex-wrap items-end gap-2">
      <IconButton
        label={t('previous')}
        icon={<CaretLeftIcon aria-hidden className="size-5" />}
        onClick={() => {
          onChange(shiftDay(day, -1));
        }}
        className="border border-line-strong"
      />
      <nav aria-label={t('sheets')} className="min-w-0 flex-1 overflow-x-auto">
        <ul className="flex gap-1 border-b border-line-strong">
          {days.map((candidate) => (
            <li key={candidate}>
              <button
                type="button"
                aria-current={candidate === day ? 'date' : undefined}
                onClick={() => {
                  onChange(candidate);
                }}
                className={cn(
                  'min-h-11 rounded-t-sm border border-b-0 px-3 text-sm font-semibold whitespace-nowrap tabular',
                  candidate === day
                    ? 'border-line-strong bg-surface text-primary'
                    : 'border-transparent bg-rice-100 text-ink hover:text-primary',
                )}
              >
                {sheetName(candidate, locale === 'bn')}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <IconButton
        label={t('next')}
        icon={<CaretRightIcon aria-hidden className="size-5" />}
        disabled={day >= today}
        onClick={() => {
          onChange(shiftDay(day, 1));
        }}
        className="border border-line-strong"
      />
      <label className="flex flex-col gap-1 text-sm font-semibold">
        {t('jump')}
        <input
          type="date"
          value={day}
          max={today}
          onChange={(event) => {
            if (event.target.value) onChange(event.target.value);
          }}
          className="min-h-11 rounded-sm border border-line-strong bg-surface px-3 text-base text-ink focus-visible:border-primary"
        />
      </label>
    </div>
  );
}
