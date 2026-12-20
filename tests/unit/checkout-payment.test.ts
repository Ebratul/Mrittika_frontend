import { describe, expect, it } from 'vitest';

import { paymentOutcome } from '@/lib/checkout/bkash';
import { needsTrxId } from '@/lib/checkout/schema';
import { isOffered, readCheckoutSettings } from '@/lib/checkout/settings';

const methods = (online: boolean) => ({ bkash: { online, demo: online } });

describe('ways to pay', () => {
  it('offers bKash online or with a merchant number, and Nagad only with a number', () => {
    const none = readCheckoutSettings({}, methods(false));
    const online = readCheckoutSettings({}, methods(true));
    const manual = readCheckoutSettings({ 'payment.bkashNumber': '01700000000' });
    expect([none, online, manual].map((settings) => isOffered('BKASH', settings))).toEqual([
      false,
      true,
      true,
    ]);
    expect(isOffered('NAGAD', online)).toBe(false);
    expect(isOffered('COD', none)).toBe(true);
  });

  it('asks for a transaction id only when money is sent by hand', () => {
    expect(needsTrxId({ paymentIntent: 'COD', bkashOnline: true })).toBe(false);
    expect(needsTrxId({ paymentIntent: 'BKASH', bkashOnline: true })).toBe(false);
    expect(needsTrxId({ paymentIntent: 'BKASH', bkashOnline: false })).toBe(true);
    expect(needsTrxId({ paymentIntent: 'NAGAD', bkashOnline: true })).toBe(true);
  });

  it('reads only known results from the address', () => {
    expect(paymentOutcome('success')).toBe('success');
    expect(paymentOutcome('<b>')).toBeNull();
    expect(paymentOutcome(null)).toBeNull();
  });
});
