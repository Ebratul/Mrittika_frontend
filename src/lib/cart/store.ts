'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface LineBase {
  slug: string;
  nameBn: string;
  nameEn: string | null;
  /** Integer paisa, a snapshot for display; the server prices the order again at checkout. */
  unitPricePaisa: number;
  qty: number;
  note?: string | null;
}

/** A size a dala can be ordered in, with its price in paisa, so the cart can switch sizes without the API. */
export interface CartVariant {
  id: string;
  label: string | null;
  persons: number;
  pricePaisa: number;
}

export interface ProductLineInput extends LineBase {
  kind: 'product';
  productId: string;
  variantId?: string | null;
  variantLabel?: string | null;
  /** The sizes a dala can be switched to in the cart; empty for dishes without sizes. */
  variants?: readonly CartVariant[];
}

/** A set menu line; `qty` is the number of persons (business rules §1.3). */
export interface SetMenuLineInput extends LineBase {
  kind: 'setMenu';
  setMenuId: string;
  /** The menu's minimum head count; the line never goes below it. */
  minQty: number;
}

export type CartLineInput = ProductLineInput | SetMenuLineInput;
export type CartLine = CartLineInput & { key: string };

export function lineKey(line: CartLineInput): string {
  return line.kind === 'product'
    ? `${line.productId}:${line.variantId ?? ''}`
    : `setMenu:${line.setMenuId}`;
}

function assertWhole(value: number, what: string): void {
  if (!Number.isInteger(value) || value < 0) throw new Error(`${what} must be a whole number`);
}

export function minQtyOf(line: CartLineInput): number {
  return line.kind === 'setMenu' ? line.minQty : 1;
}

interface CartState {
  lines: CartLine[];
  /** Adds the quantity to an existing line with the same product and size; a new note replaces the old one. */
  addLine: (line: CartLineInput) => void;
  setQty: (key: string, qty: number) => void;
  /** Switches a dala line to another size; it merges into a line already in that size. */
  setVariant: (key: string, variantId: string) => void;
  removeLine: (key: string) => void;
  clear: () => void;
}

// Bump when the stored line shape changes; older carts are dropped rather than read with the wrong shape.
const CART_VERSION = 3;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      addLine: (input) => {
        assertWhole(input.unitPricePaisa, 'unitPricePaisa');
        assertWhole(input.qty, 'qty');
        if (input.qty === 0) return;
        const key = lineKey(input);
        set(({ lines }) => {
          const existing = lines.find((line) => line.key === key);
          if (!existing) return { lines: [...lines, { ...input, key }] };
          return {
            lines: lines.map((line) =>
              line.key === key
                ? {
                    ...line,
                    unitPricePaisa: input.unitPricePaisa,
                    qty: line.qty + input.qty,
                    note: input.note ?? line.note ?? null,
                  }
                : line,
            ),
          };
        });
      },
      setQty: (key, qty) => {
        assertWhole(qty, 'qty');
        set(({ lines }) => ({
          lines:
            qty === 0
              ? lines.filter((line) => line.key !== key)
              : lines.map((line) =>
                  line.key === key ? { ...line, qty: Math.max(qty, minQtyOf(line)) } : line,
                ),
        }));
      },
      setVariant: (key, variantId) => {
        set(({ lines }) => {
          const line = lines.find((item) => item.key === key);
          if (!line || line.kind !== 'product') return { lines };
          const variant = line.variants?.find((option) => option.id === variantId);
          if (!variant || line.variantId === variantId) return { lines };
          const switched: CartLine = {
            ...line,
            variantId: variant.id,
            variantLabel: variant.label,
            unitPricePaisa: variant.pricePaisa,
          };
          switched.key = lineKey(switched);
          const target = lines.find((item) => item.key === switched.key);
          if (!target) return { lines: lines.map((item) => (item.key === key ? switched : item)) };
          // Same dish in that size already: add the quantities together and drop this line.
          return {
            lines: lines
              .filter((item) => item.key !== key)
              .map((item) =>
                item.key === switched.key ? { ...item, qty: item.qty + switched.qty } : item,
              ),
          };
        });
      },
      removeLine: (key) => {
        set(({ lines }) => ({ lines: lines.filter((line) => line.key !== key) }));
      },
      clear: () => {
        set({ lines: [] });
      },
    }),
    {
      name: 'mcs-cart',
      version: CART_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ lines }) => ({ lines }),
      migrate: () => ({ lines: [] }),
    },
  ),
);

export function selectSubtotalPaisa({ lines }: Pick<CartState, 'lines'>): number {
  return lines.reduce((sum, line) => sum + line.unitPricePaisa * line.qty, 0);
}

/** What the badge counts: units of a product, but one per set menu, whose quantity is a head count. */
export function selectCount({ lines }: Pick<CartState, 'lines'>): number {
  return lines.reduce((sum, line) => sum + (line.kind === 'setMenu' ? 1 : line.qty), 0);
}

/** A dala line whose size has not been chosen yet; it cannot be checked out until it has one. */
export function needsVariant(line: CartLineInput): boolean {
  return line.kind === 'product' && (line.variants?.length ?? 0) > 0 && !line.variantId;
}

export function selectHasUnsizedLine({ lines }: Pick<CartState, 'lines'>): boolean {
  return lines.some(needsVariant);
}
