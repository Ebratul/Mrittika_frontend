import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { ContentPage } from '@/lib/api/content';
import { formatDate } from '@/lib/format';
import { CONTACT_PATH } from '@/lib/seo/site';

import { Markdown } from './markdown';
import { PageHeader } from './page-header';

/** Policy and terms: the owner's text from the admin, as written. */
export function LegalPage({ page, path }: { page: ContentPage; path: string }) {
  const t = useTranslations('legal');
  const locale = useLocale() as Locale;
  return (
    <>
      <PageHeader title={page.title} trail={[{ label: page.title, path }]}>
        <p className="mt-3 text-sm text-ink-muted">
          {t('updated', { date: formatDate(page.updatedAt, locale) })}
        </p>
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <Markdown source={page.body} />
        <p className="mt-12 max-w-prose border-t border-line pt-6 text-ink-muted">
          {t('questions')}{' '}
          <Link
            href={CONTACT_PATH}
            className="font-semibold text-primary underline underline-offset-4"
          >
            {t('contact')}
          </Link>
        </p>
      </div>
    </>
  );
}
