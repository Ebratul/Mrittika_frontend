/** Shop events the site reports; amounts are integer paisa and nothing personal is ever part of a payload. */
export interface AnalyticsEvents {
  view_item: { productId: string; slug: string; pricePaisa: number | null };
  add_to_cart: { itemId: string; variantId: string | null; qty: number; pricePaisa: number };
  begin_checkout: { lines: number; subtotalPaisa: number };
  purchase: { orderNo: string; subtotalPaisa: number; paymentIntent: string };
}

export type AnalyticsEvent = keyof AnalyticsEvents;

export type AnalyticsAdapter = <E extends AnalyticsEvent>(
  event: E,
  payload: AnalyticsEvents[E],
) => void;

const noop: AnalyticsAdapter = () => undefined;

let adapter: AnalyticsAdapter = noop;

/** No provider is chosen yet; one is plugged in here without touching the call sites. */
export function setAnalyticsAdapter(next: AnalyticsAdapter | null): void {
  adapter = next ?? noop;
}

export function track<E extends AnalyticsEvent>(event: E, payload: AnalyticsEvents[E]): void {
  try {
    adapter(event, payload);
  } catch {
    // A broken tracker must never break ordering.
  }
}
