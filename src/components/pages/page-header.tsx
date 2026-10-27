import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { AlpanaDivider } from '@/components/site/alpana-divider';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import type { Locale } from '@/i18n/routing';
import { Routes } from '@/lib/routes';
import { breadcrumbJsonLd } from '@/lib/seo/json-ld';
import { absoluteUrl } from '@/lib/seo/site';

import { JsonLd } from './json-ld';

interface PageHeaderProps {
  title: string;
  intro?: string | null;
  /** The trail after the home page, ending with this page. */
  trail: readonly { label: string; path: string }[];
  children?: ReactNode;
}

/** Title block of the inner pages; the breadcrumb is shown and also published as BreadcrumbList data. */
export function PageHeader({ title, intro, trail, children }: PageHeaderProps) {
  const t = useTranslations('seo');
  const locale = useLocale() as Locale;
  const crumbs = [{ label: t('home'), path: Routes.home }, ...trail];
  return (
    <header className="paper-grain relative bg-tint">
      <JsonLd
        data={breadcrumbJsonLd(
          crumbs.map((crumb) => ({ name: crumb.label, url: absoluteUrl(locale, crumb.path) })),
        )}
      />
      <div className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 lg:pt-8 lg:pb-14">
        <Breadcrumb items={crumbs.map((crumb) => ({ label: crumb.label, href: crumb.path }))} />
        <h1 className="mt-6 max-w-3xl text-3xl font-semibold text-ink sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {intro ? <p className="mt-4 max-w-2xl text-lg text-ink-muted">{intro}</p> : null}
        {children}
      </div>
      <AlpanaDivider className="absolute inset-x-0 bottom-0 translate-y-1/2" />
    </header>
  );
}
