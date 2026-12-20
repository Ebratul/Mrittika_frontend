import type { paths } from '@/lib/api/schema';

import type { PaymentIntent } from './schema';
import type { LeadRules } from './slots';

export interface CheckoutSettings extends LeadRules {
  /** Merchant numbers exactly as staff entered them; null when not set, and then that method is off. */
  bkashNumber: string | null;
  nagadNumber: string | null;
  /** bKash is paid on bKash's own page after ordering, without a transaction id to type. */
  bkashOnline: boolean;
  /** That page is bKash's sandbox: no real money moves. */
  bkashDemo: boolean;
}

type PaymentMethods =
  paths['/api/v1/payments/methods']['get']['responses'][200]['content']['application/json'];

/** The API's own default until settings load: a day's notice, no same-day orders. */
const DEFAULT_LEAD: LeadRules = { minLeadHours: 24, sameDayAllowed: false };

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

/** The API sends a loose key → value map, so every value is checked before use. */
export function readCheckoutSettings(
  settings: Record<string, unknown> | undefined,
  methods?: PaymentMethods,
): CheckoutSettings {
  const hours = settings?.['order.minLeadHours'];
  const sameDay = settings?.['order.sameDayAllowed'];
  return {
    minLeadHours:
      typeof hours === 'number' && Number.isInteger(hours) && hours >= 0
        ? hours
        : DEFAULT_LEAD.minLeadHours,
    sameDayAllowed: typeof sameDay === 'boolean' ? sameDay : DEFAULT_LEAD.sameDayAllowed,
    bkashNumber: text(settings?.['payment.bkashNumber']),
    nagadNumber: text(settings?.['payment.nagadNumber']),
    bkashOnline: methods?.bkash.online ?? false,
    bkashDemo: methods?.bkash.demo ?? false,
  };
}

/** The merchant number for a manual method, or null when staff have not set one (the method is then off). */
export function merchantNumber(intent: PaymentIntent, settings: CheckoutSettings): string | null {
  if (intent === 'BKASH') return settings.bkashNumber;
  if (intent === 'NAGAD') return settings.nagadNumber;
  return null;
}

/** Whether a customer can choose this way of paying. */
export function isOffered(intent: PaymentIntent, settings: CheckoutSettings): boolean {
  if (intent === 'COD') return true;
  if (intent === 'BKASH' && settings.bkashOnline) return true;
  return merchantNumber(intent, settings) !== null;
}
