const BANGLA_ZERO = '০'.charCodeAt(0);

function asciiDigits(text: string): string {
  return text.replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - BANGLA_ZERO));
}

/**
 * What a person typed into a taka field, as integer paisa: Bangla or ASCII digits, grouping commas, an optional ৳
 * and up to two decimals. Empty gives null; anything else that is not an amount gives NaN.
 */
export function parseTakaInput(text: string): number | null {
  const cleaned = asciiDigits(text)
    .replace(/[৳,\s]/g, '')
    .replace(/^Tk\.?/i, '');
  if (cleaned === '') return null;
  const match = /^(\d+)(?:\.(\d{0,2}))?$/.exec(cleaned);
  if (!match) return Number.NaN;
  const [, taka = '0', paisa = ''] = match;
  return Number(taka) * 100 + Number(paisa.padEnd(2, '0'));
}

/** The editable text for an amount: plain digits, decimals only when there are paisa. */
export function paisaToInput(paisa: number | null): string {
  if (paisa === null) return '';
  const taka = Math.trunc(paisa / 100);
  const rest = Math.abs(paisa % 100);
  return rest === 0 ? String(taka) : `${String(taka)}.${String(rest).padStart(2, '0')}`;
}
