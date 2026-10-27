const HOUR_MS = 60 * 60_000;
const DHAKA_OFFSET = '+06:00';

export interface LeadTimeRules {
  minLeadHours: number;
  sameDayAllowed: boolean;
}

/** Until the settings load, ask for a day's notice, the same default the API ships with. */
export const DEFAULT_RULES: LeadTimeRules = { minLeadHours: 24, sameDayAllowed: false };

/** "YYYY-MM-DDTHH:mm" on Dhaka time, the format of <input type="datetime-local">. */
export function dhakaLocal(instant: Date): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(instant)
      .map((part) => [part.type, part.value]),
  ) as Record<string, string>;
  return `${parts.year ?? ''}-${parts.month ?? ''}-${parts.day ?? ''}T${parts.hour ?? ''}:${parts.minute ?? ''}`;
}

/** The input's value as an ISO instant; the form is always about Dhaka time, whatever the device's zone. */
export function fromDhakaLocal(value: string): string {
  return `${value}:00${DHAKA_OFFSET}`;
}

/** Mirrors the API's earliestAllowed: now + lead hours, pushed to tomorrow's start when same-day is off. */
export function earliestEvent(now: Date, rules: LeadTimeRules): string {
  const earliest = new Date(now.getTime() + rules.minLeadHours * HOUR_MS);
  const local = dhakaLocal(earliest);
  if (rules.sameDayAllowed || local.slice(0, 10) !== dhakaLocal(now).slice(0, 10)) return local;
  const tomorrow = dhakaLocal(new Date(now.getTime() + 24 * HOUR_MS)).slice(0, 10);
  return `${tomorrow}T00:00`;
}

/** The API turns down events more than a year ahead, almost always a typo in the year. */
export function latestEvent(now: Date): string {
  return dhakaLocal(new Date(now.getTime() + 365 * 24 * HOUR_MS));
}

export function readRules(settings: Record<string, unknown> | undefined): LeadTimeRules {
  const hours = settings?.['order.minLeadHours'];
  const sameDay = settings?.['order.sameDayAllowed'];
  return {
    minLeadHours: typeof hours === 'number' ? hours : DEFAULT_RULES.minLeadHours,
    sameDayAllowed: typeof sameDay === 'boolean' ? sameDay : DEFAULT_RULES.sameDayAllowed,
  };
}
