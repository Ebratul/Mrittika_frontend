'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { adminKeys } from '@/lib/admin/query-keys';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

import type { AdminOrderRow } from './types';

const SOUND_KEY = 'mcs-admin-order-sound';
export const ORDER_POLL_MS = 20_000;

function readSoundSetting(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) === 'on';
  } catch {
    return false;
  }
}

function writeSoundSetting(on: boolean): void {
  try {
    window.localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch {
    // Private windows may refuse storage; the toggle still works for this visit.
  }
}

let audio: AudioContext | null = null;

function beep(): void {
  if (typeof window.AudioContext !== 'function') return;
  audio ??= new AudioContext();
  const context = audio;
  void context.resume().then(() => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.3, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.4);
  });
}

/**
 * Polls the newest orders every 20 s. Orders created after the first answer are reported once through `onNew`, with
 * a short beep when the sound is on (off by default, remembered in this browser).
 */
export function useNewOrderAlert(onNew: (orders: AdminOrderRow[]) => void) {
  const client = useQueryClient();
  const [soundOn, setSoundOn] = useState(readSoundSetting);
  const seen = useRef<Set<string> | null>(null);
  const report = useRef(onNew);

  useEffect(() => {
    report.current = onNew;
  }, [onNew]);

  const latest = useQuery({
    queryKey: [...adminKeys.resource('orders'), 'latest'],
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/orders', {
          params: { query: { page: 1, pageSize: 12, dateField: 'createdAt' } },
        }),
      ),
    refetchInterval: ORDER_POLL_MS,
    refetchIntervalInBackground: true,
  });

  useEffect(() => {
    const rows = latest.data?.data;
    if (!rows) return;
    if (seen.current === null) {
      seen.current = new Set(rows.map((row) => row.id));
      return;
    }
    const known = seen.current;
    const fresh = rows.filter((row) => !known.has(row.id));
    if (fresh.length === 0) return;
    for (const row of fresh) known.add(row.id);
    report.current(fresh);
    if (readSoundSetting()) beep();
    void client.invalidateQueries({ queryKey: adminKeys.resource('orders') });
  }, [latest.data, client]);

  const toggleSound = useCallback((on: boolean) => {
    writeSoundSetting(on);
    setSoundOn(on);
    if (on) beep();
  }, []);

  return { soundOn, toggleSound };
}
