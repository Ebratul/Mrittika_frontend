'use client';

import type { Locale } from '@/i18n/routing';
import { browserApi } from '@/lib/api/browser';
import { unwrap } from '@/lib/api/errors';
import type { CartLineInput } from '@/lib/cart';
import { toPaisa } from '@/lib/format';

export interface PastOrderItem {
  nameBn: string;
  variantLabelBn: string | null;
  persons: number | null;
  quantity: number;
}

/**
 * Order lines keep names, not catalogue ids, so each line is looked up again by its Bangla name (and size).
 * Today's price goes into the cart; checkout prices it once more. Lines no longer on sale are skipped.
 */
export async function resolveReorder(
  items: readonly PastOrderItem[],
  locale: Locale,
): Promise<{ lines: CartLineInput[]; missing: number }> {
  const setMenus = items.some((item) => item.variantLabelBn === null)
    ? unwrap(await browserApi.GET('/api/v1/set-menus', { params: { query: { locale } } }))
    : [];
  const lines: CartLineInput[] = [];
  let missing = 0;
  for (const item of items) {
    const menu = setMenus.find((candidate) => candidate.nameBn === item.nameBn);
    if (menu && item.variantLabelBn === null) {
      lines.push({
        kind: 'setMenu',
        setMenuId: menu.id,
        slug: menu.slug,
        nameBn: menu.nameBn,
        nameEn: menu.nameEn,
        unitPricePaisa: toPaisa(menu.pricePerPerson),
        qty: Math.max(item.quantity, menu.minQty),
        minQty: menu.minQty,
      });
      continue;
    }
    const found = unwrap(
      await browserApi.GET('/api/v1/products', {
        params: { query: { q: item.nameBn, locale, pageSize: 24 } },
      }),
    ).data.find((product) => product.nameBn === item.nameBn);
    const variant = found?.variants.find(
      (option) => option.labelBn === item.variantLabelBn || option.persons === item.persons,
    );
    const price = variant?.price ?? (found?.variants.length === 0 ? found.priceFrom : null);
    if (!found || found.stockStatus === 'OUT_OF_STOCK' || price === null) {
      missing += 1;
      continue;
    }
    lines.push({
      kind: 'product',
      productId: found.id,
      variantId: variant?.id ?? null,
      variantLabel: variant?.label ?? null,
      slug: found.slug,
      nameBn: found.nameBn,
      nameEn: found.nameEn,
      unitPricePaisa: toPaisa(price),
      qty: item.quantity,
    });
  }
  return { lines, missing };
}
