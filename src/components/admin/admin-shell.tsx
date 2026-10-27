'use client';

import { ListIcon, MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type ReactNode, useCallback, useEffect, useState } from 'react';

import { BrandMark } from '@/components/site/brand-mark';
import { LanguageSwitcher } from '@/components/site/language-switcher';
import { Drawer } from '@/components/ui/drawer';
import { IconButton } from '@/components/ui/icon-button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { errorKind } from '@/lib/admin/api-errors';
import { navFor, navItemFor } from '@/lib/admin/nav';
import { ADMIN_CHANGE_PASSWORD, ADMIN_HOME, ADMIN_LOGIN } from '@/lib/admin/next-path';
import { adminKeys } from '@/lib/admin/query-keys';
import { useSignOut, useStaffSession } from '@/lib/admin/staff-session';
import { onStaffSessionExpired } from '@/lib/api/admin-session';

import { AdminNav } from './admin-nav';
import { CommandPalette } from './command-palette';
import { ErrorPanel } from './error-panel';
import { ForbiddenState } from './forbidden-state';
import { UserMenu } from './user-menu';

function Brand() {
  const t = useTranslations('adminShell');
  return (
    <Link href={ADMIN_HOME} className="flex min-h-11 items-center gap-2.5 rounded-sm">
      <BrandMark className="size-9" />
      <span className="leading-tight">
        <span className="block font-display text-lg font-semibold">{t('brand')}</span>
        <span className="block text-xs text-ink-muted">{t('brandTagline')}</span>
      </span>
    </Link>
  );
}

function ShellLoading() {
  const t = useTranslations('adminCommon');
  return (
    <div aria-busy="true" className="flex min-h-dvh flex-col gap-4 p-6">
      <span className="sr-only">{t('loading')}</span>
      <Skeleton className="h-11 w-60" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-72 w-full" />
    </div>
  );
}

/**
 * The admin frame for staff pages. It renews the session from the refresh cookie on load, sends anyone without one
 * to the login page, forces a temporary password to be changed first, and shows the 403 state on pages the role
 * may not open.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const t = useTranslations('adminShell');
  const pathname = usePathname();
  const router = useRouter();
  const client = useQueryClient();
  const { user, can, error } = useStaffSession();
  const signOut = useSignOut();
  const [navOpen, setNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const signedOut = error !== null && errorKind(error) === 'unauthorized';

  const toLogin = useCallback(() => {
    const next = `${pathname}${window.location.search}`;
    router.replace({ pathname: ADMIN_LOGIN, query: { next } });
  }, [pathname, router]);

  useEffect(() => {
    if (signedOut) toLogin();
  }, [signedOut, toLogin]);

  useEffect(() => {
    if (user?.mustChangePassword) router.replace(ADMIN_CHANGE_PASSWORD);
  }, [user, router]);

  useEffect(
    () =>
      onStaffSessionExpired(() => {
        client.removeQueries({ queryKey: adminKeys.all });
        toLogin();
      }),
    [client, toLogin],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleSignOut = useCallback(() => {
    void signOut().then(() => {
      router.replace(ADMIN_LOGIN);
    });
  }, [signOut, router]);

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
  }, []);

  if (error && !signedOut)
    return (
      <div className="p-6">
        <ErrorPanel
          error={error}
          onRetry={() => void client.refetchQueries({ queryKey: adminKeys.me() })}
        />
      </div>
    );
  if (!user || user.mustChangePassword) return <ShellLoading />;

  const sections = navFor(user.permissions);
  const item = navItemFor(pathname);
  const allowed = !item?.permission || can(item.permission);

  return (
    <div className="min-h-dvh bg-page lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-line bg-rice-100 lg:flex">
        <div className="border-b border-line px-5 py-4">
          <Brand />
        </div>
        <AdminNav sections={sections} activeId={item?.id ?? null} />
      </aside>

      <div className="flex min-w-0 flex-col">
        <div className="sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-line bg-surface px-3 sm:px-5">
          <IconButton
            label={t('openNav')}
            icon={<ListIcon aria-hidden className="size-6" />}
            onClick={() => {
              setNavOpen(true);
            }}
            className="lg:hidden"
          />
          <div className="lg:hidden">
            <Brand />
          </div>
          <button
            type="button"
            onClick={() => {
              setPaletteOpen(true);
            }}
            aria-keyshortcuts="Control+K Meta+K"
            className="ml-auto flex min-h-11 min-w-11 items-center gap-2 rounded-sm border border-line-strong px-3 text-sm text-ink-muted hover:border-primary hover:text-ink lg:ml-0 lg:w-80"
          >
            <MagnifyingGlassIcon aria-hidden className="size-5" />
            <span className="hidden sm:inline">{t('searchOrJump')}</span>
            <span className="sr-only sm:hidden">{t('searchOrJump')}</span>
            <kbd className="ml-auto hidden rounded-sm border border-line px-1.5 text-xs font-semibold lg:inline">
              Ctrl K
            </kbd>
          </button>
          <LanguageSwitcher className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm px-2 text-sm font-semibold text-ink hover:bg-tint lg:ml-auto" />
          <UserMenu user={user} onSignOut={handleSignOut} />
        </div>

        <div className="mx-auto w-full max-w-[90rem] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {allowed ? children : <ForbiddenState />}
        </div>
      </div>

      <Drawer
        side="start"
        open={navOpen}
        onClose={() => {
          setNavOpen(false);
        }}
        title={t('navLabel')}
      >
        <div className="-mx-5 -my-4">
          <AdminNav
            sections={sections}
            activeId={item?.id ?? null}
            onNavigate={() => {
              setNavOpen(false);
            }}
          />
        </div>
      </Drawer>
      <CommandPalette
        open={paletteOpen}
        onClose={closePalette}
        sections={sections}
        canCreateProduct={can('catalog:write')}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
