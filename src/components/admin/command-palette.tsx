'use client';

import {
  MagnifyingGlassIcon,
  PlusIcon,
  SignOutIcon,
  TranslateIcon,
} from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';
import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Dialog } from '@/components/ui/dialog';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { NavSection } from '@/lib/admin/nav';
import { cn } from '@/lib/cn';

import { NavIcon } from './nav-icon';

interface Command {
  id: string;
  label: string;
  hint: string;
  icon: ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  sections: readonly NavSection[];
  canCreateProduct: boolean;
  onSignOut: () => void;
}

/** ⌘K / Ctrl+K: jump to any page the role may open, or run a common action, from the keyboard. */
export function CommandPalette({
  open,
  onClose,
  sections,
  canCreateProduct,
  onSignOut,
}: CommandPaletteProps) {
  const t = useTranslations('adminShell');
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale() as Locale;
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);

  const close = useCallback(() => {
    setQuery('');
    setActive(0);
    onClose();
  }, [onClose]);

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => {
      router.push(href);
      close();
    };
    const pages = sections.flatMap((section) =>
      section.items.map((item) => ({
        id: item.id,
        label: t(`nav.${item.id}`),
        hint: t(`groups.${section.group}`),
        icon: <NavIcon id={item.id} className="size-5" />,
        run: go(item.href),
      })),
    );
    const actions: Command[] = [
      ...(canCreateProduct
        ? [
            {
              id: 'new-product',
              label: t('commands.newProduct'),
              hint: t('commands.action'),
              icon: <PlusIcon aria-hidden weight="duotone" className="size-5" />,
              run: go('/admin/catalog/products/new'),
            },
          ]
        : []),
      {
        id: 'language',
        label: t('commands.switchLanguage'),
        hint: t('commands.action'),
        icon: <TranslateIcon aria-hidden weight="duotone" className="size-5" />,
        run: () => {
          router.replace(pathname, { locale: locale === 'bn' ? 'en' : 'bn' });
          close();
        },
      },
      {
        id: 'sign-out',
        label: t('signOut'),
        hint: t('commands.action'),
        icon: <SignOutIcon aria-hidden weight="duotone" className="size-5" />,
        run: () => {
          close();
          onSignOut();
        },
      },
    ];
    return [...pages, ...actions];
  }, [sections, canCreateProduct, t, router, pathname, locale, close, onSignOut]);

  const needle = query.trim().toLowerCase();
  const matches = needle
    ? commands.filter((command) => command.label.toLowerCase().includes(needle))
    : commands;
  const current = Math.min(active, Math.max(matches.length - 1, 0));

  // Runs after the dialog's own effect has opened it, so focus lands in the search box, not on Close.
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current + step + matches.length) % Math.max(matches.length, 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      matches[current]?.run();
    }
  }

  return (
    <Dialog open={open} onClose={close} title={t('commands.title')}>
      <div className="flex flex-col gap-3">
        <label className="relative block">
          <span className="sr-only">{t('commands.search')}</span>
          <MagnifyingGlassIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-muted"
          />
          <input
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={
              matches[current] ? `${listId}-${matches[current].id}` : undefined
            }
            aria-autocomplete="list"
            ref={input}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={t('commands.placeholder')}
            className="min-h-12 w-full rounded-sm border border-line-strong bg-surface pr-3 pl-10 text-base text-ink placeholder:text-ink-muted focus-visible:border-primary"
          />
        </label>
        <ul id={listId} role="listbox" aria-label={t('commands.results')} className="flex flex-col">
          {matches.map((command, index) => (
            <li
              key={command.id}
              id={`${listId}-${command.id}`}
              role="option"
              aria-selected={index === current}
              onPointerMove={() => {
                setActive(index);
              }}
              onClick={command.run}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-3 text-sm',
                index === current ? 'bg-tint text-ink' : 'text-ink',
              )}
            >
              <span className="text-earth-700">{command.icon}</span>
              <span className="flex-1 font-medium">{command.label}</span>
              <span className="text-xs text-ink-muted">{command.hint}</span>
            </li>
          ))}
          {matches.length === 0 ? (
            <li
              role="option"
              aria-selected="false"
              aria-disabled="true"
              className="px-3 py-2 text-sm text-ink-muted"
            >
              {t('commands.empty')}
            </li>
          ) : null}
        </ul>
      </div>
    </Dialog>
  );
}
