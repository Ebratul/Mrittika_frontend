'use client';

import { HeartIcon, ShoppingBagIcon, SignOutIcon } from '@phosphor-icons/react/ssr';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { type SyntheticEvent, useState } from 'react';

import { Button, buttonClasses } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { browserApi } from '@/lib/api/browser';
import { ApiError, unwrap } from '@/lib/api/errors';
import { setAccessToken } from '@/lib/api/session';
import { formatDate, formatTaka, toBanglaDigits, toPaisa } from '@/lib/format';
import { normalizeBdPhone } from '@/lib/phone';
import { Routes } from '@/lib/routes';

const CSRF = { header: { 'X-Requested-With': 'mcs' as const } };

/** Signed out: the OTP form. Signed in (token in memory, or the refresh cookie): profile and orders. */
export function AccountPanel() {
  // A 401 here means no session; the browser client has already tried the refresh cookie.
  const me = useQuery({
    queryKey: ['customer', 'me'],
    retry: false,
    queryFn: async ({ signal }) => {
      try {
        return unwrap(await browserApi.GET('/api/v1/customers/me', { signal }));
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
  });

  if (me.isPending) return <Skeleton className="h-48 max-w-md" />;
  if (!me.data) return <SignInForm />;
  return <Profile name={me.data.name} phone={me.data.phone} />;
}

function SignInForm() {
  const t = useTranslations('account');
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
          setAccessToken(accessToken);
          void queryClient.invalidateQueries({ queryKey: ['customer'] });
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
            hint={t('phoneHint')}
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
            className="self-start text-sm font-semibold text-primary hover:underline"
          >
            {t('changePhone')}
          </button>
        </form>
      )}
    </div>
  );
}

function Profile({ name, phone }: { name: string | null; phone: string }) {
  const t = useTranslations('account');
  const locale = useLocale() as Locale;
  const queryClient = useQueryClient();

  const orders = useQuery({
    queryKey: ['customer', 'orders'],
    queryFn: async ({ signal }) =>
      unwrap(
        await browserApi.GET('/api/v1/customers/me/orders', {
          params: { query: { pageSize: 10 } },
          signal,
        }),
      ),
  });

  const signOut = useMutation({
    mutationFn: async () =>
      browserApi.POST('/api/v1/auth/logout', { params: CSRF, body: { subject: 'customer' } }),
    onSettled: () => {
      setAccessToken(null);
      queryClient.setQueryData(['customer', 'me'], null);
      queryClient.removeQueries({ queryKey: ['customer', 'orders'] });
    },
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">{t('orders')}</h2>
        {orders.isPending ? (
          <Skeleton className="h-32" />
        ) : orders.isError ? (
          <p className="text-danger">{t('errors.generic')}</p>
        ) : orders.data.data.length === 0 ? (
          <p className="text-ink-muted">{t('noOrders')}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line rounded-md border border-line bg-surface">
            {orders.data.data.map((order) => (
              <li key={order.orderNo} className="flex flex-wrap items-center gap-x-6 gap-y-1 p-4">
                <span className="font-semibold tabular">{order.orderNo}</span>
                <span className="text-sm text-ink-muted">
                  {formatDate(order.createdAt, locale)}
                </span>
                <span className="text-sm text-ink-muted">
                  {t('items', { count: order.itemCount })}
                </span>
                <span className="rounded-full bg-tint px-2.5 py-0.5 text-sm font-semibold">
                  {t(`status.${order.status}`)}
                </span>
                <span className="ml-auto text-right font-semibold tabular">
                  {formatTaka(toPaisa(order.total), locale)}
                  {order.deliveryChargePending ? (
                    <span className="block text-xs font-normal text-ink-muted">
                      {t('deliveryPending')}
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className="flex flex-col gap-3 rounded-md border border-line bg-surface p-5">
        <p className="text-lg font-semibold">
          {name ? t('greeting', { name }) : t('greetingNoName')}
        </p>
        <p className="text-ink-muted tabular">{locale === 'bn' ? toBanglaDigits(phone) : phone}</p>
        <Link href={Routes.wishlist} className={buttonClasses('secondary')}>
          <HeartIcon aria-hidden weight="duotone" className="size-5" />
          {t('wishlist')}
        </Link>
        <Link href={Routes.cart} className={buttonClasses('secondary')}>
          <ShoppingBagIcon aria-hidden weight="duotone" className="size-5" />
          {t('cart')}
        </Link>
        <Button
          variant="danger"
          disabled={signOut.isPending}
          onClick={() => {
            signOut.mutate();
          }}
        >
          <SignOutIcon aria-hidden weight="duotone" className="size-5" />
          {t('signOut')}
        </Button>
      </aside>
    </div>
  );
}

/** People type the SMS code in Bangla digits as often as ASCII. */
function normalizeDigits(value: string): string {
  return value
    .replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6))
    .replace(/\s/g, '');
}
