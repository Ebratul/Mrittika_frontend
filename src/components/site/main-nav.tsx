'use client';

import { useTranslations } from 'next-intl';

import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

import { navLinks } from './nav-links';

export function MainNav() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  return (
    <nav aria-label={t('label')} className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {navLinks.map((link) => {
          const current = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <li key={link.key}>
              <Link
                href={link.href}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  // A turmeric diamond under the label marks the current page, and appears on hover.
                  'relative inline-flex min-h-11 items-center rounded-sm px-3 font-medium transition-colors duration-200 ease-calm after:absolute after:bottom-1 after:left-1/2 after:size-1.5 after:-translate-x-1/2 after:rotate-45 after:bg-accent after:transition-opacity after:duration-200',
                  current
                    ? 'text-primary after:opacity-100'
                    : 'text-ink after:opacity-0 hover:text-primary hover:after:opacity-100',
                )}
              >
                {t(link.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
