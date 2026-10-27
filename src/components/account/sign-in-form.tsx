'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { type SyntheticEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Locale } from '@/i18n/routing';
import { CSRF, setSignedInHint } from '@/lib/account/session';
import { mergeWishlist } from '@/lib/account/wishlist-sync';
import { browserApi } from '@/lib/api/browser';
import { ApiError, unwrap } from '@/lib/api/errors';
import { setAccessToken } from '@/lib/api/session';
import { normalizeBdPhone } from '@/lib/phone';

/** People type the SMS code in Bangla digits as often as ASCII. */
function normalizeDigits(value: string): string {
  return value
    .replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6))
    .replace(/\s/g, '');
}

/** Phone, then the SMS code; on success the device's saved items join the account's wishlist. */
export function SignInForm() {
  const t = useTranslations('account');
  const locale = useLocale() as Locale;
  const queryClient = useQueryClient();
  const [phoneInput, setPhoneInput] = useState('');
  const [phone, setPhone] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const describe = (failure: unknown) =>
    failure instanceof ApiError && failure.status === 429
      ? t('errors.tooMany')
      : failure instanceof ApiError && failure.status === 401
        ? t('errors.wrongCode')
        : t('errors.generic');

  const request = useMutation({
    mutationFn: async (number: string) =>
      unwrap(
        await browserApi.POST('/api/v1/auth/customer/otp/request', { body: { phone: number } }),
      ),
  });
  const verify = useMutation({
    mutationFn: async (body: { phone: string; code: string }) =>
      unwrap(await browserApi.POST('/api/v1/auth/customer/otp/verify', { params: CSRF, body })),
  });

  function onRequest(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const number = normalizeBdPhone(phoneInput);
    if (!number) {
      setError(t('errors.phone'));
      return;
    }
    request.mutate(number, {
      onSuccess: () => {
        setPhone(number);
        setCode('');
      },
      onError: (failure) => {
        setError(describe(failure));
      },
    });
  }

  async function finishSignIn(accessToken: string) {
    setAccessToken(accessToken);
    setSignedInHint(true);
    // The account still opens if the merge fails; the device list is left as it was.
    const merged = await mergeWishlist(locale).catch(() => null);
    if (merged) queryClient.setQueryData(['customer', 'wishlist', locale], merged);
    await queryClient.invalidateQueries({ queryKey: ['customer', 'me'] });
  }

  function onVerify(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const digits = normalizeDigits(code);
    if (!phone || !/^\d{6}$/.test(digits)) {
      setError(t('errors.code'));
      return;
    }
    verify.mutate(
      { phone, code: digits },
      {
        onSuccess: ({ accessToken }) => {
          void finishSignIn(accessToken);
        },
        onError: (failure) => {
          setError(describe(failure));
        },
      },
    );
  }

  return (
    <div className="flex max-w-md flex-col gap-4 rounded-md border border-line bg-surface p-6">
      {phone === null ? (
        <form onSubmit={onRequest} noValidate className="flex flex-col gap-4">
          <Input
            label={t('phone')}
            error={error ?? undefined}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={phoneInput}
            onChange={(event) => {
              setPhoneInput(event.target.value);
            }}
          />
          <Button type="submit" size="lg" disabled={request.isPending}>
            {t('sendCode')}
          </Button>
        </form>
      ) : (
        <form onSubmit={onVerify} noValidate className="flex flex-col gap-4">
          <p aria-live="polite" className="text-sm text-ink-muted">
            {t('codeSent', { phone })}
          </p>
          <Input
            label={t('code')}
            error={error ?? undefined}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
            }}
          />
          <Button type="submit" size="lg" disabled={verify.isPending}>
            {t('verify')}
          </Button>
          <button
            type="button"
            onClick={() => {
              setPhone(null);
              setError(null);
            }}
            className="inline-flex min-h-11 items-center self-start text-sm font-semibold text-primary hover:underline"
          >
            {t('changePhone')}
          </button>
        </form>
      )}
    </div>
  );
}
