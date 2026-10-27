import { MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { Routes } from '@/lib/routes';

export default function NotFound() {
  const t = useTranslations('errors');
  const common = useTranslations('common');
  const nav = useTranslations('nav');
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-start gap-5 px-4 py-20 sm:px-6 lg:py-28">
      <MagnifyingGlassIcon aria-hidden weight="duotone" className="size-12 text-primary" />
      <h1 className="text-3xl font-semibold sm:text-4xl">{t('notFoundTitle')}</h1>
      <p className="max-w-prose text-lg text-ink-muted">{t('notFoundBody')}</p>
      <div className="flex flex-wrap gap-3">
        <Link href={Routes.home} className={buttonClasses('primary', 'lg')}>
          {common('backHome')}
        </Link>
        <Link href={Routes.shop} className={buttonClasses('secondary', 'lg')}>
          {nav('shop')}
        </Link>
      </div>
    </section>
  );
}
