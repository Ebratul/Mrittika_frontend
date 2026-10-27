'use client';

import { useLocale } from 'next-intl';
import { useCallback } from 'react';

import type { Locale } from '@/i18n/routing';
import { formatTaka, toPaisa } from '@/lib/format';

import { formatQuantity } from './quantity';

/** Formatters for the API's decimal strings: money as ৳ through paisa, quantities without trailing zeros. */
export function useAmounts() {
  const locale = useLocale() as Locale;
  const money = useCallback((amount: string) => formatTaka(toPaisa(amount), locale), [locale]);
  const paisa = useCallback((value: number) => formatTaka(value, locale), [locale]);
  const quantity = useCallback((value: string) => formatQuantity(value, locale), [locale]);
  return { money, paisa, quantity, locale };
}
