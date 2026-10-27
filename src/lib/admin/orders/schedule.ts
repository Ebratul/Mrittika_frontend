/** A `datetime-local` value read as Dhaka wall time (UTC+6, no daylight saving), as an ISO instant. */
export function dhakaLocalToIso(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+06:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** The `datetime-local` value for an instant, on Dhaka time. */
export function isoToDhakaLocal(at: Date): string {
  return new Date(at.getTime() + 6 * 3_600_000).toISOString().slice(0, 16);
}

/** A Google Maps search for a delivery address. */
export function mapLink(parts: readonly (string | null | undefined)[]): string {
  const query = [...parts.filter(Boolean), 'Chattogram'].join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
