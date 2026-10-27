'use client';

import { MinusIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';

import type { Locale } from '@/i18n/routing';
import { toBanglaDigits } from '@/lib/format';

import { IconButton } from './icon-button';

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label,
}: QuantityStepperProps) {
  const t = useTranslations('common');
  const locale = useLocale() as Locale;
  const shown = locale === 'bn' ? toBanglaDigits(String(value)) : String(value);
  return (
    <div
      role="group"
      aria-label={label ?? t('quantity')}
      className="inline-flex items-center self-start rounded-sm border border-line-strong bg-surface"
    >
      <IconButton
        label={t('decrease')}
        icon={<MinusIcon aria-hidden className="size-4" />}
        disabled={value <= min}
        onClick={() => {
          onChange(value - 1);
        }}
      />
      <output aria-live="polite" className="min-w-10 text-center text-base font-semibold tabular">
        {shown}
      </output>
      <IconButton
        label={t('increase')}
        icon={<PlusIcon aria-hidden className="size-4" />}
        disabled={value >= max}
        onClick={() => {
          onChange(value + 1);
        }}
      />
    </div>
  );
}
