import { browserApi } from '@/lib/api/browser';
import { unwrap } from '@/lib/api/errors';

export const PAYMENT_OUTCOMES = ['success', 'failed', 'cancelled', 'pending'] as const;
export type PaymentOutcome = (typeof PAYMENT_OUTCOMES)[number];

/** The API sends customers back from bKash with ?payment=; anything else in it is ignored. */
export function paymentOutcome(value: string | null): PaymentOutcome | null {
  return PAYMENT_OUTCOMES.find((outcome) => outcome === value) ?? null;
}

/**
 * Leaves for bKash's payment page. Answers false when there was nothing left to pay (an earlier payment had
 * gone through after all), and the page stays.
 */
export async function payWithBkash(orderNo: string, phone: string): Promise<boolean> {
  const { redirectUrl } = unwrap(
    await browserApi.POST('/api/v1/payments/bkash', { body: { orderNo, phone } }),
  );
  if (redirectUrl === null) return false;
  if (new URL(redirectUrl).protocol !== 'https:') throw new Error('unexpected payment address');
  window.location.assign(redirectUrl);
  return true;
}
