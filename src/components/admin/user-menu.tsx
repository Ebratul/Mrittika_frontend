'use client';

import {
  ArrowSquareOutIcon,
  CaretDownIcon,
  LockKeyIcon,
  SignOutIcon,
  UserCircleIcon,
} from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';

import { Link } from '@/i18n/navigation';
import { ADMIN_CHANGE_PASSWORD } from '@/lib/admin/next-path';
import type { StaffUser } from '@/lib/admin/staff-session';

const itemClasses =
  'flex min-h-11 w-full items-center gap-3 rounded-sm px-3 text-left text-sm font-medium text-ink hover:bg-tint';

/** A disclosure, not an ARIA menu: three links and a button read better as a plain list. */
export function UserMenu({ user, onSignOut }: { user: StaffUser; onSignOut: () => void }) {
  const t = useTranslations('adminShell');
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
      if (event instanceof PointerEvent && root.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setOpen((value) => !value);
        }}
        className="flex min-h-11 items-center gap-2 rounded-sm px-2 text-sm font-semibold text-ink hover:bg-tint"
      >
        <UserCircleIcon aria-hidden weight="duotone" className="size-6 text-earth-700" />
        <span className="hidden max-w-40 truncate sm:inline">{user.name}</span>
        <span className="sr-only sm:hidden">{t('userMenu', { name: user.name })}</span>
        <CaretDownIcon aria-hidden className="size-4" />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute right-0 z-40 mt-1 w-64 rounded-md border border-line bg-surface p-2 shadow-overlay"
      >
        <div className="border-b border-line px-3 pt-1 pb-2">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-sm text-ink-muted">{user.email}</p>
          <p className="mt-1 text-xs font-semibold text-earth-700">{t(`roles.${user.role}`)}</p>
        </div>
        <ul className="pt-1">
          <li>
            <Link href={ADMIN_CHANGE_PASSWORD} className={itemClasses}>
              <LockKeyIcon aria-hidden weight="duotone" className="size-5" />
              {t('changePassword')}
            </Link>
          </li>
          <li>
            <Link href="/" className={itemClasses}>
              <ArrowSquareOutIcon aria-hidden weight="duotone" className="size-5" />
              {t('viewSite')}
            </Link>
          </li>
          <li>
            <button type="button" onClick={onSignOut} className={itemClasses}>
              <SignOutIcon aria-hidden weight="duotone" className="size-5" />
              {t('signOut')}
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}
