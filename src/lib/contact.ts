/** Bangladeshi mobile numbers are stored as 01XXXXXXXXX; links need the +880 international form. */
export function telHref(phone: string): string {
  return `tel:+88${phone}`;
}

export function whatsappHref(phone: string): string {
  return `https://wa.me/88${phone}`;
}

/** Links typed in by staff (social pages, map) are shown only when they are plain https URLs. */
export function safeExternalUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    return new URL(value).protocol === 'https:' ? value : null;
  } catch {
    return null;
  }
}
