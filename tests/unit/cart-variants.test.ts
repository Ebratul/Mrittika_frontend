import { describe, expect, it } from 'vitest';

import { displayPaisa, perPersonPaisa, pickVariant } from '@/components/product/variants';

const variants = [
  { id: 'v2', persons: 2, price: '1000.00' },
  { id: 'v3', persons: 3, price: '1500.00' },
  { id: 'v6', persons: 6, price: '3000.00' },
  { id: 'v10', persons: 10, price: '4750.00' },
];

describe('dala sizes', () => {
  it('opens on the size the listing is filtered to', () => {
    expect(pickVariant(variants, 6)?.id).toBe('v6');
  });

  it('falls back to the smallest size when there is no filter or no such size', () => {
    expect(pickVariant(variants, null)?.id).toBe('v2');
    expect(pickVariant(variants, 8)?.id).toBe('v2');
  });

  it('has no size for a product sold by the piece', () => {
    expect(pickVariant([], 6)).toBeNull();
  });

  it('switches the price with the size', () => {
    expect(displayPaisa(pickVariant(variants, 2), '1000.00')).toBe(100_000);
    expect(displayPaisa(pickVariant(variants, 6), '1000.00')).toBe(300_000);
  });

  it('uses the "from" price when there are no sizes, and nothing when there is no price', () => {
    expect(displayPaisa(null, '500.00')).toBe(50_000);
    expect(displayPaisa(null, null)).toBeNull();
  });

  it('shows the per-person price rounded to whole taka (business rules §1.1)', () => {
    expect(perPersonPaisa({ id: 'v6', persons: 6, price: '3000.00' })).toBe(50_000);
    // 4750 / 10 = 475; 1000 / 3 = 333.33… → ৳333
    expect(perPersonPaisa({ id: 'v10', persons: 10, price: '4750.00' })).toBe(47_500);
    expect(perPersonPaisa({ id: 'v3', persons: 3, price: '1000.00' })).toBe(33_300);
  });
});
