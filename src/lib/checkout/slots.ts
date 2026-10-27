const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;
/** Bangladesh has no daylight saving, so Dhaka time is always UTC+6. */
const DHAKA_OFFSET_MS = 6 * HOUR_MS;
const DHAKA_OFFSET = '+06:00';

/** Delivery hours offered at checkout, on Dhaka time; the last slot is 9 pm. */
export const SLOT_HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] as const;

export interface LeadRules {
  minLeadHours: number;
  sameDayAllowed: boolean;
}

export interface SlotDay {
  /** YYYY-MM-DD on Dhaka time. */
  date: string;
  /** HH:mm on Dhaka time. */
  times: string[];
}

/** The Dhaka calendar date of an instant. */
export function dhakaDate(instant: Date): string {
  return new Date(instant.getTime() + DHAKA_OFFSET_MS).toISOString().slice(0, 10);
}

/** A Dhaka date and time as an ISO instant with offset, the format the API takes for scheduledAt. */
export function toScheduledAt(date: string, time: string): string {
  return `${date}T${time}:00${DHAKA_OFFSET}`;
}

function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/**
 * Mirrors the API's lead-time check: a slot must be at least `minLeadHours` away, and when same-day orders are
 * off it must also fall on a later Dhaka date than today.
 */
export function earliestAllowed(now: Date, rules: LeadRules): number {
  const byLead = now.getTime() + rules.minLeadHours * HOUR_MS;
  if (rules.sameDayAllowed) return byLead;
  const tomorrowStart = Date.parse(`${addDays(dhakaDate(now), 1)}T00:00:00${DHAKA_OFFSET}`);
  return Math.max(byLead, tomorrowStart);
}

/** The next `days` Dhaka dates that still have at least one open delivery slot. */
export function buildSlotDays(now: Date, rules: LeadRules, days = 14): SlotDay[] {
  const earliest = earliestAllowed(now, rules);
  const today = dhakaDate(now);
  const result: SlotDay[] = [];
  for (let offset = 0; result.length < days && offset < days + 30; offset += 1) {
    const date = addDays(today, offset);
    const times = SLOT_HOURS.map((hour) => `${String(hour).padStart(2, '0')}:00`).filter(
      (time) => Date.parse(toScheduledAt(date, time)) >= earliest,
    );
    if (times.length > 0) result.push({ date, times });
  }
  return result;
}

export function isSlotOpen(now: Date, rules: LeadRules, date: string, time: string): boolean {
  return Date.parse(toScheduledAt(date, time)) >= earliestAllowed(now, rules);
}
