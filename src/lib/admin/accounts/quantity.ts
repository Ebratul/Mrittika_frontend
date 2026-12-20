import type { Locale } from '@/i18n/routing';
import { toBanglaDigits } from '@/lib/format';

const BANGLA_ZERO = '০'.charCodeAt(0);

/** What a person typed into a quantity field, with ASCII digits and no spaces or commas. */
export function cleanQuantity(text: string): string {
  return text
    .replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - BANGLA_ZERO))
    .replace(/[,\s]/g, '')
    .replace(/^−/, '-');
}

/** An adminCommon.form message key when the text is not a quantity the API accepts (up to 3 decimals). */
export function quantityError(text: string, { signed = false } = {}): string | undefined {
  const value = cleanQuantity(text);
  if (value === '') return 'required';
  const pattern = signed ? /^-?\d{1,9}(\.\d{1,3})?$/ : /^\d{1,9}(\.\d{1,3})?$/;
  if (!pattern.test(value)) return 'invalidQuantity';
  return /^-?0*(\.0*)?$/.test(value) ? 'invalidQuantity' : undefined;
}

/** Thousandths of a unit, as an integer, so quantity × cost never meets a float. */
function toMilli(quantity: string): bigint {
  const match = /^(-)?(\d+)(?:\.(\d{1,3}))?$/.exec(cleanQuantity(quantity));
  if (!match) return 0n;
  const [, sign, whole = '0', fraction = ''] = match;
  const milli = BigInt(whole) * 1000n + BigInt(fraction.padEnd(3, '0'));
  return sign ? -milli : milli;
}

/** quantity × unit cost in paisa, rounded half up as the API rounds; the server's figure stays final. */
export function lineTotalPaisa(quantity: string, unitCostPaisa: number): number {
  const product = toMilli(quantity) * BigInt(unitCostPaisa);
  const rounded = product >= 0n ? (product + 500n) / 1000n : (product - 500n) / 1000n;
  return Number(rounded);
}

/** "110.000" → "110", "2.500" → "2.5"; Bangla digits on /bn. */
export function formatQuantity(quantity: string, locale: Locale): string {
  const trimmed = quantity.includes('.') ? quantity.replace(/\.?0+$/, '') : quantity;
  const text = trimmed.replace(/^-/, '−');
  return locale === 'bn' ? toBanglaDigits(text) : text;
}
