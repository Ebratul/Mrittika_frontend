import { PhoneIcon, TruckIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { telHref } from '@/lib/contact';

import { LanguageSwitcher } from './language-switcher';

export function TopBar({ phone }: { phone: string | null }) {
  const t = useTranslations('topbar');
  return (
    <div>
      <div className="paper-grain relative bg-earth-900 text-rice-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 text-sm sm:px-6">
          <p className="flex min-h-11 items-center gap-2">
            <TruckIcon aria-hidden weight="duotone" className="size-4 shrink-0 text-turmeric-400" />
            {t('delivery')}
          </p>
          <div className="flex items-center gap-1">
            {phone ? (
              <a
                href={telHref(phone)}
                className="hidden min-h-11 items-center gap-1.5 rounded-sm px-2 tabular hover:text-turmeric-300 sm:inline-flex"
              >
                <PhoneIcon aria-hidden weight="duotone" className="size-4" />
                {t('call', { phone })}
              </a>
            ) : null}
            <LanguageSwitcher className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm px-2 font-semibold hover:text-turmeric-300" />
          </div>
        </div>
      </div>
      <div aria-hidden className="scallop-edge rotate-180 text-earth-900" />
    </div>
  );
}
