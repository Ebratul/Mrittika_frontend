'use client';

import { CaretRightIcon, ListIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Drawer } from '@/components/ui/drawer';
import { Link } from '@/i18n/navigation';
import type { Category } from '@/lib/api/public';
import { Routes } from '@/lib/routes';

import { navLinks } from './nav-links';

/** On phones this drawer is the whole menu: categories first, then the site's pages. */
export function CategoryDrawer({ categories }: { categories: readonly Category[] }) {
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
  };
  const linkClass =
    'flex min-h-11 items-center justify-between gap-3 rounded-sm px-2 hover:bg-tint hover:text-primary';

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
        }}
        className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-tint px-3.5 font-semibold text-primary transition-colors duration-200 ease-calm hover:bg-clay-100"
      >
        <ListIcon aria-hidden weight="duotone" className="size-5" />
        {t('categories')}
      </button>
      <Drawer open={open} onClose={close} title={t('categories')} side="start">
        <nav aria-label={t('categories')}>
          <ul className="flex flex-col">
            {categories.map((category) => (
              <li key={category.id}>
                <Link href={Routes.category(category.slug)} onClick={close} className={linkClass}>
                  <span>{category.name}</span>
                  <CaretRightIcon aria-hidden className="size-4 text-ink-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t('label')} className="mt-4 border-t border-line pt-4 lg:hidden">
          <ul className="flex flex-col">
            {navLinks.map((link) => (
              <li key={link.key}>
                <Link href={link.href} onClick={close} className={linkClass}>
                  {t(link.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Drawer>
    </>
  );
}
