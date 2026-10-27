import { describe, expect, it } from 'vitest';

import {
  formatDate,
  formatDateTime,
  formatTaka,
  fromPaisa,
  toBanglaDigits,
  toPaisa,
} from '@/lib/format';

describe('paisa', () => {
  it('parses API amounts without floats and writes them back', () => {
    expect(toPaisa('4150.00')).toBe(415_000);
    expect(toPaisa('0.1')).toBe(10);
    expect(toPaisa('-500.50')).toBe(-50_050);
    expect(fromPaisa(415_000)).toBe('4150.00');
    expect(fromPaisa(-5)).toBe('-0.05');
    // 0.1 + 0.2 in taka stays exact as paisa.
    expect(fromPaisa(toPaisa('0.10') + toPaisa('0.20'))).toBe('0.30');
    expect(() => toPaisa('12,50')).toThrow();
    expect(() => fromPaisa(1.5)).toThrow();
  });
});

describe('formatTaka', () => {
  it('groups like Bangladeshi amounts and uses Bangla digits on /bn', () => {
    expect(formatTaka(415_000, 'bn')).toBe('৳৪,১৫০');
    expect(formatTaka(415_000, 'en')).toBe('৳4,150');
    expect(formatTaka(12_000_000, 'en')).toBe('৳1,20,000');
    expect(formatTaka(365_025, 'bn')).toBe('৳৩,৬৫০.২৫');
    expect(formatTaka(415_000, 'bn', { banglaDigits: false })).toBe('৳4,150');
    expect(formatTaka(-50_000, 'en')).toBe('−৳500');
  });

  it('writes Bangla digits', () => {
    expect(toBanglaDigits('01712-345678')).toBe('০১৭১২-৩৪৫৬৭৮');
  });
});

describe('dates', () => {
  it('shows the Dhaka day even when UTC is still the day before', () => {
    expect(formatDate('2026-10-27T19:00:00.000Z', 'en')).toBe('28 October 2026');
    expect(formatDate('2026-10-27T19:00:00.000Z', 'bn')).toContain('২৮');
    expect(formatDateTime('2026-10-27T19:00:00.000Z', 'en')).toContain('01:00');
  });
});
