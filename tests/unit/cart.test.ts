import { beforeEach, describe, expect, it } from 'vitest';

import { type CartLineInput, lineKey, selectCount, selectSubtotalPaisa, useCart } from '@/lib/cart';

const sixPersonDala: CartLineInput = {
  kind: 'product',
  productId: 'p-dala',
  variantId: 'v-6',
  variantLabel: '৬ জনের',
  slug: 'khandani-dala',
  nameBn: 'খান্দানি ডালা',
  nameEn: 'Khandani Dala',
  unitPricePaisa: 300_000,
  qty: 1,
};

const roast: CartLineInput = {
  kind: 'product',
  productId: 'p-roast',
  slug: 'chicken-roast',
  nameBn: 'চিকেন রোস্ট',
  nameEn: 'Chicken Roast',
  unitPricePaisa: 33_350,
  qty: 3,
};

const setMenu: CartLineInput = {
  kind: 'setMenu',
  setMenuId: 's-1',
  slug: 'set-menu-1',
  nameBn: 'সেট ম্যানু ১',
  nameEn: null,
  unitPricePaisa: 50_000,
  qty: 10,
  minQty: 10,
};

function state() {
  return useCart.getState();
}

beforeEach(() => {
  localStorage.clear();
  state().clear();
});

describe('cart store', () => {
  it('keys lines by product and size, and by set menu', () => {
    expect(lineKey(sixPersonDala)).toBe('p-dala:v-6');
    expect(lineKey(roast)).toBe('p-roast:');
    expect(lineKey(setMenu)).toBe('setMenu:s-1');
  });

  it('adds to the same line when the product and size match', () => {
    state().addLine(sixPersonDala);
    state().addLine({ ...sixPersonDala, qty: 2 });
    expect(state().lines).toHaveLength(1);
    expect(state().lines[0]?.qty).toBe(3);
  });

  it('keeps different sizes of one dala on separate lines', () => {
    state().addLine(sixPersonDala);
    state().addLine({ ...sixPersonDala, variantId: 'v-8', unitPricePaisa: 400_000 });
    expect(state().lines).toHaveLength(2);
  });

  it('sums the subtotal in whole paisa, with no float drift', () => {
    state().addLine(sixPersonDala);
    state().addLine(roast);
    state().addLine(setMenu);
    // 3000.00 + 3 × 333.50 + 10 × 500.00
    expect(selectSubtotalPaisa(state())).toBe(300_000 + 100_050 + 500_000);
    expect(Number.isInteger(selectSubtotalPaisa(state()))).toBe(true);
  });

  it('counts product units but one per set menu, whose quantity is a head count', () => {
    state().addLine(sixPersonDala);
    state().addLine(roast);
    state().addLine(setMenu);
    expect(selectCount(state())).toBe(1 + 3 + 1);
  });

  it('changes and removes lines', () => {
    state().addLine(roast);
    const key = lineKey(roast);
    state().setQty(key, 5);
    expect(state().lines[0]?.qty).toBe(5);
    state().setQty(key, 0);
    expect(state().lines).toEqual([]);
    state().addLine(roast);
    state().removeLine(key);
    expect(state().lines).toEqual([]);
  });

  it('never takes a set menu below its minimum head count (business rules §1.3)', () => {
    state().addLine(setMenu);
    state().setQty(lineKey(setMenu), 3);
    expect(state().lines[0]?.qty).toBe(10);
  });

  it('refuses fractional money or quantities', () => {
    expect(() => {
      state().addLine({ ...roast, unitPricePaisa: 333.5 });
    }).toThrow();
    expect(() => {
      state().addLine({ ...roast, qty: 1.5 });
    }).toThrow();
  });

  it('persists the lines under a versioned key', () => {
    state().addLine(sixPersonDala);
    const stored = JSON.parse(localStorage.getItem('mcs-cart') ?? '{}') as {
      version: number;
      state: { lines: unknown[] };
    };
    expect(stored.version).toBe(2);
    expect(stored.state.lines).toHaveLength(1);
  });
});
