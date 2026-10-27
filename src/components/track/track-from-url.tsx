'use client';

import { useSearchParams } from 'next/navigation';

import { TrackOrder } from './track-order';

/** The order number from a tracking link (`/track?orderNo=MCS-000123`); the phone is always typed in. */
export function TrackFromUrl() {
  const orderNo = useSearchParams().get('orderNo') ?? '';
  return <TrackOrder initialOrderNo={orderNo.slice(0, 20)} />;
}
