import { toPaisa } from '@/lib/format';

interface PricedVariant {
  id: string;
  persons: number;
  price: string;
}

/** The variant for a party size, else the smallest one, so a filter for 6 opens the card on ৬ জনের. */
export function pickVariant<V extends PricedVariant>(
  variants: readonly V[],
  persons: number | null,
): V | null {
  return variants.find((variant) => variant.persons === persons) ?? variants[0] ?? null;
}

/** "প্রতি জন প্রায় ৳X" (business rules §1.1): rounded to whole taka, as it is only a guide. */
export function perPersonPaisa(variant: PricedVariant): number {
  return Math.round(toPaisa(variant.price) / variant.persons / 100) * 100;
}

/** A card's price: the chosen size's, or the product's "from" price when it has no sizes. */
export function displayPaisa(
  variant: PricedVariant | null,
  priceFrom: string | null,
): number | null {
  if (variant) return toPaisa(variant.price);
  return priceFrom === null ? null : toPaisa(priceFrom);
}
