import type { Locale } from '@/i18n/routing';

import { toBanglaDigits } from './digits';

/**
 * The API sends money as decimal strings ("4150.00"). The client works in integer paisa so sums never meet a
 * float; this parses the string digit by digit.
 */
export function toPaisa(amount: string): number {
  const match = /^(-)?(\d+)(?:\.(\d{1,2}))?$/.exec(amount.trim());
  if (!match) throw new Error(`Not a money amount: ${amount}`);
  const [, sign, taka = '0', paisa = ''] = match;
  const value = Number(taka) * 100 + Number(paisa.padEnd(2, '0'));
  return sign ? -value : value;
}

/** Back to the API's decimal string. */
export function fromPaisa(paisa: number): string {
  if (!Number.isInteger(paisa)) throw new Error(`Paisa must be whole: ${String(paisa)}`);
  const sign = paisa < 0 ? '-' : '';
  const abs = Math.abs(paisa);
  return `${sign}${String(Math.trunc(abs / 100))}.${String(abs % 100).padStart(2, '0')}`;
}

/** 1,20,000: thousands, then lakhs and crores, as amounts are written in Bangladesh. */
function groupSouthAsian(integer: string): string {
  if (integer.length <= 3) return integer;
  return `${integer.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${integer.slice(-3)}`;
}

export interface TakaOptions {
  /** Bangla digits on /bn pages unless the reader switched them off. */
  banglaDigits?: boolean;
}

/** "৳৪,১৫০" / "৳4,150"; paisa only when there are any. */
export function formatTaka(paisa: number, locale: Locale, options: TakaOptions = {}): string {
  const [integer = '0', fraction = '00'] = fromPaisa(Math.abs(paisa)).split('.');
  const text = `${groupSouthAsian(integer)}${fraction === '00' ? '' : `.${fraction}`}`;
  const digits = options.banglaDigits ?? locale === 'bn';
  return `${paisa < 0 ? '−' : ''}৳${digits ? toBanglaDigits(text) : text}`;
}
