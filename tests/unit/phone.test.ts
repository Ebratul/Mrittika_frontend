import { describe, expect, it } from 'vitest';

import { earliestEvent, fromDhakaLocal } from '@/components/menus/lead-time';
import { normalizeBdPhone } from '@/lib/phone';

describe('normalizeBdPhone (business rules §3)', () => {
  it.each(['01712345678', '+880 1712-345678', '8801712345678', '০১৭১২৩৪৫৬৭৮', '(017) 1234.5678'])(
    'reads %s as 01712345678',
    (input) => {
      expect(normalizeBdPhone(input)).toBe('01712345678');
    },
  );

  it.each(['01212345678', '0171234567', '017123456789', 'call me', ''])('rejects %s', (input) => {
    expect(normalizeBdPhone(input)).toBeNull();
  });
});

describe('booking lead time', () => {
  // 10:00 on 1 Dec 2026, Dhaka time.
  const now = new Date('2026-12-01T10:00:00+06:00');

  it('adds the lead hours on Dhaka time', () => {
    expect(earliestEvent(now, { minLeadHours: 24, sameDayAllowed: false })).toBe(
      '2026-12-02T10:00',
    );
  });

  it('moves a same-day result to the next morning when same-day events are not taken', () => {
    expect(earliestEvent(now, { minLeadHours: 4, sameDayAllowed: false })).toBe('2026-12-02T00:00');
    expect(earliestEvent(now, { minLeadHours: 4, sameDayAllowed: true })).toBe('2026-12-01T14:00');
  });

  it('sends the chosen time with the Dhaka offset', () => {
    expect(fromDhakaLocal('2026-12-12T19:00')).toBe('2026-12-12T19:00:00+06:00');
  });
});
