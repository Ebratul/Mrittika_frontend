const CANONICAL = /^01[3-9]\d{8}$/;
const BANGLA_ZERO = 0x09e6;

/**
 * Business rules §3: Bangla digits become ASCII, separators go, +880/880 becomes 0. Returns the canonical
 * `01XXXXXXXXX` form, or null when the result is not a Bangladeshi mobile number.
 */
export function normalizeBdPhone(input: string): string | null {
  const ascii = input.replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - BANGLA_ZERO));
  const local = ascii.replace(/[\s\-.()]/g, '').replace(/^\+?880/, '0');
  return CANONICAL.test(local) ? local : null;
}
