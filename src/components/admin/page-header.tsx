'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Breadcrumb } from '@/components/ui/breadcrumb';
import { usePathname } from '@/i18n/navigation';
import { navItemFor } from '@/lib/admin/nav';
import { ADMIN_HOME } from '@/lib/admin/next-path';

interface PageHeaderProps {
  title: string;
  /** One line under the title saying what the page is for. */
  description?: string;
  /** Buttons on the right: the page's main action goes last. */
  actions?: ReactNode;
}

/** Title, breadcrumbs from the nav model (dashboard › section › this page) and the page's actions. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  const t = useTranslations('adminShell');
  const pathname = usePathname();
  const item = navItemFor(pathname);
  const crumbs = [{ label: t('nav.dashboard'), href: ADMIN_HOME }];
  if (item && item.id !== 'dashboard') {
    const itemLabel = t(`nav.${item.id}`);
    if (itemLabel !== title) crumbs.push({ label: itemLabel, href: item.href });
  }
  if (!item || item.id !== 'dashboard') crumbs.push({ label: title, href: pathname });

  return (
    <header className="mb-6 flex flex-col gap-3">
      {crumbs.length > 1 ? <Breadcrumb items={crumbs} /> : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
          {description ? <p className="mt-1 max-w-prose text-ink-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
