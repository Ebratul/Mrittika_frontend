/** Small checks for the sheet forms; each returns an adminCommon.form message key or undefined. */
export function requiredText(value: string, max: number): string | undefined {
  if (value.trim() === '') return 'required';
  return value.trim().length > max ? 'tooLong' : undefined;
}

export function optionalText(value: string, max: number): string | undefined {
  return value.trim().length > max ? 'tooLong' : undefined;
}

export function optionalUrl(value: string): string | undefined {
  if (value.trim() === '') return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? undefined : 'invalidUrl';
  } catch {
    return 'invalidUrl';
  }
}

/** Paisa from a MoneyInput: required and above zero. */
export function requiredAmount(paisa: number | null): string | undefined {
  if (paisa === null) return 'pricePositive';
  if (Number.isNaN(paisa)) return 'invalidAmount';
  return paisa > 0 ? undefined : 'pricePositive';
}

export function wholeNumber(value: string, min: number, max: number): string | undefined {
  if (!/^\d+$/.test(value.trim())) return 'invalidNumber';
  const number = Number(value);
  return number < min || number > max ? 'invalidNumber' : undefined;
}

export const blankToNull = (value: string): string | null =>
  value.trim() === '' ? null : value.trim();

/** True when no check found a problem. */
export function isClean(errors: Readonly<Record<string, string | undefined>>): boolean {
  return Object.values(errors).every((error) => error === undefined);
}
