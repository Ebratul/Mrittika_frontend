import type { CartLine } from '@/lib/cart';

export interface CheckoutItem {
  productId?: string;
  variantId?: string;
  setMenuId?: string;
  quantity: number;
}

/** Cart lines as the API's checkout items; prices are left out because the server prices every line again. */
export function toCheckoutItems(lines: readonly CartLine[]): CheckoutItem[] {
  return lines.map((line) =>
    line.kind === 'setMenu'
      ? { setMenuId: line.setMenuId, quantity: line.qty }
      : {
          productId: line.productId,
          ...(line.variantId ? { variantId: line.variantId } : {}),
          quantity: line.qty,
        },
  );
}

/** Kitchen notes typed on product pages travel with the order's own note, one line per dish. */
export function orderNotes(lines: readonly CartLine[], note: string): string | null {
  const parts = lines
    .filter((line) => line.note)
    .map((line) => `${line.nameBn}: ${line.note ?? ''}`);
  if (note) parts.push(note);
  const joined = parts.join('\n').slice(0, 1000);
  return joined === '' ? null : joined;
}

/** A fresh key per order attempt; a retry of the same attempt reuses it so the API never places it twice. */
export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

const LAST_ORDER_KEY = 'mcs-last-order';

/**
 * The success page reads the order through tracking, which needs the phone. It stays in this tab only and
 * never goes into a URL.
 */
export function rememberLastOrder(orderNo: string, phone: string): void {
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ orderNo, phone }));
  } catch {
    // Storage can be blocked; the success page then asks for the phone.
  }
}

export function lastOrderPhone(orderNo: string): string | null {
  try {
    const raw = sessionStorage.getItem(LAST_ORDER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { orderNo?: unknown; phone?: unknown };
    return parsed.orderNo === orderNo && typeof parsed.phone === 'string' ? parsed.phone : null;
  } catch {
    return null;
  }
}
