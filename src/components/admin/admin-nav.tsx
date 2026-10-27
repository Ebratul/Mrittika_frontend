'use client';

import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import type { NavItemId, NavSection } from '@/lib/admin/nav';
import { cn } from '@/lib/cn';

import { NavIcon } from './nav-icon';

interface AdminNavProps {
  sections: readonly NavSection[];
  activeId: NavItemId | null;
  onNavigate?: () => void;
}

/** The role's sections, in the order the owner's day runs: overview, sales, kitchen, accounts, content, settings. */
export function AdminNav({ sections, activeId, onNavigate }: AdminNavProps) {
  const t = useTranslations('adminShell');
  return (
    <nav aria-label={t('navLabel')} className="flex flex-col gap-5 px-3 py-4">
      {sections.map((section) => (
        <div key={section.group}>
          <h2 className="px-3 pb-1.5 text-xs font-semibold tracking-wide text-ink-muted uppercase">
            {t(`groups.${section.group}`)}
          </h2>
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const active = item.id === activeId;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-11 items-center gap-3 rounded-sm border-l-3 px-3 text-sm font-medium transition-colors',
                      active
                        ? 'border-primary bg-surface font-semibold text-primary'
                        : 'border-transparent text-ink hover:bg-surface/70',
                    )}
                  >
                    <NavIcon id={item.id} className="size-5 shrink-0" />
                    {t(`nav.${item.id}`)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
