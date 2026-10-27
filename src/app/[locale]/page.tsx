import { getTranslations } from 'next-intl/server';

import { buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { staticLocale } from '@/i18n/static-locale';
import { Routes } from '@/lib/routes';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = staticLocale((await params).locale);
  const [meta, nav] = await Promise.all([
    getTranslations({ locale, namespace: 'meta' }),
    getTranslations({ locale, namespace: 'nav' }),
  ]);
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
      <h1 className="max-w-3xl text-4xl font-semibold sm:text-5xl">{meta('title')}</h1>
      <p className="mt-5 max-w-2xl text-lg text-ink-muted">{meta('description')}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={Routes.dala} className={buttonClasses('primary', 'lg')}>
          {nav('dala')}
        </Link>
        <Link href={Routes.programMenu} className={buttonClasses('secondary', 'lg')}>
          {nav('programMenu')}
        </Link>
      </div>
    </section>
  );
}
