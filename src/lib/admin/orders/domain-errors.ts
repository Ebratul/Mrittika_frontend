import { ApiError } from '@/lib/api/errors';

/** Order and payment refusals the shared error mapper does not know; each has an adminOrders.errors message. */
const DOMAIN_CODES = [
  'ILLEGAL_TRANSITION',
  'DELIVERY_CHARGE_REQUIRED',
  'RIDER_REQUIRED',
  'PAYMENT_EXCEEDS_DUE',
  'PDF_UNAVAILABLE',
  'ITEM_UNAVAILABLE',
  'PRICE_CHANGED',
] as const;
export type DomainCode = (typeof DOMAIN_CODES)[number];

function isDomainCode(code: string): code is DomainCode {
  return (DOMAIN_CODES as readonly string[]).includes(code);
}

/**
 * Runs an API call and turns a known business refusal into a CONFLICT carrying a translated sentence, which the
 * admin mutation toast shows as it is.
 */
export async function explainRefusal<T>(
  call: () => Promise<T>,
  message: (code: DomainCode) => string,
): Promise<T> {
  try {
    return await call();
  } catch (error) {
    if (error instanceof ApiError && isDomainCode(error.code))
      throw new ApiError({
        statusCode: error.status,
        code: 'CONFLICT',
        message: message(error.code),
        details: error.details,
        requestId: error.requestId ?? undefined,
      });
    throw error;
  }
}
