'use client';

import { HeartIcon, ShoppingBagIcon, SignOutIcon } from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { Button, buttonClasses } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs } from '@/components/ui/tabs';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { type Customer, setSignedInHint, useCustomer, useSignOut } from '@/lib/account/session';
import { toBanglaDigits } from '@/lib/format';
import { Routes } from '@/lib/routes';

import { AccountAddresses } from './account-addresses';
import { AccountOrders } from './account-orders';
import { AccountProfile } from './account-profile';
import { AccountWishlist } from './account-wishlist';
import { SignInForm } from './sign-in-form';

/** Signed out: the OTP form. Signed in (token in memory, or the refresh cookie): orders, addresses, wishlist, profile. */
export function AccountPanel() {
  const me = useCustomer();
  const signedIn = Boolean(me.data);

  useEffect(() => {
    if (signedIn) setSignedInHint(true);
  }, [signedIn]);

  if (me.isPending) return <Skeleton className="h-48 max-w-md" />;
  if (!me.data) return <SignInForm />;
  return <Dashboard customer={me.data} />;
}

function Dashboard({ customer }: { customer: Customer }) {
  const t = useTranslations('account');
  const locale = useLocale() as Locale;
  const signOut = useSignOut();

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
      <Tabs
        label={t('tabs.label')}
        tabs={[
          { id: 'orders', label: t('tabs.orders'), content: <AccountOrders /> },
          { id: 'addresses', label: t('tabs.addresses'), content: <AccountAddresses /> },
          { id: 'wishlist', label: t('tabs.wishlist'), content: <AccountWishlist /> },
          {
            id: 'profile',
            label: t('tabs.profile'),
            content: <AccountProfile customer={customer} />,
          },
        ]}
      />

      <aside className="flex flex-col gap-3 rounded-md border border-line bg-surface p-5">
        <p className="text-lg font-semibold">
          {customer.name ? t('greeting', { name: customer.name }) : t('greetingNoName')}
        </p>
        <p className="text-ink-muted tabular">
          {locale === 'bn' ? toBanglaDigits(customer.phone) : customer.phone}
        </p>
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
