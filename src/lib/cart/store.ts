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

export interface ProductLineInput extends LineBase {
  kind: 'product';
  productId: string;
  variantId?: string | null;
  variantLabel?: string | null;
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
  removeLine: (key: string) => void;
  clear: () => void;
}

// Bump when the stored line shape changes; older carts are dropped rather than read with the wrong shape.
const CART_VERSION = 2;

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
