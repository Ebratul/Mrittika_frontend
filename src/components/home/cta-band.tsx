import { PhoneIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { AlpanaRosette } from '@/components/site/alpana-rosette';
import { buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { telHref } from '@/lib/contact';
import { Routes } from '@/lib/routes';

export function CtaBand({ phone }: { phone: string | null }) {
  const t = useTranslations('home.cta');
  return (
    <section
      aria-labelledby="cta-title"
      className="paper-grain relative overflow-hidden bg-clay-700 text-rice-50"
    >
      <AlpanaRosette className="pointer-events-none absolute -right-20 -bottom-24 size-80 text-clay-500" />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-16">
        <div className="max-w-2xl">
          <h2 id="cta-title" className="text-3xl font-semibold text-rice-50 sm:text-4xl">
            {t('title')}
          </h2>
          <p className="mt-3 text-lg text-clay-50">{t('body')}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={Routes.shop} className={buttonClasses('secondary', 'lg', 'border-rice-50')}>
            {t('order')}
          </Link>
          <Link
            href={Routes.programMenu}
            className={buttonClasses(
              'ghost',
              'lg',
              'border border-rice-50 text-rice-50 hover:bg-clay-800',
            )}
          >
            {t('booking')}
          </Link>
          {phone ? (
            <a
              href={telHref(phone)}
              className={buttonClasses('ghost', 'lg', 'text-rice-50 tabular hover:bg-clay-800')}
            >
              <PhoneIcon aria-hidden weight="duotone" className="size-5" />
              {t('call', { phone })}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
