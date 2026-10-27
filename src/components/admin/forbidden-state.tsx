import { ProhibitIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { ADMIN_HOME } from '@/lib/admin/next-path';

/** What a role sees on a page it may not open, whether it came by link or the API answered 403. */
export function ForbiddenState() {
  const t = useTranslations('adminShell');
  return (
    <section
      aria-labelledby="forbidden-title"
      className="flex max-w-2xl flex-col items-start gap-4 rounded-md border border-line bg-surface p-6 sm:p-8"
    >
      <ProhibitIcon aria-hidden weight="duotone" className="size-11 text-danger" />
      <h1 id="forbidden-title" className="text-2xl font-semibold">
        {t('forbiddenTitle')}
      </h1>
      <p className="max-w-prose text-ink-muted">{t('forbiddenBody')}</p>
      <Link href={ADMIN_HOME} className={buttonClasses('secondary')}>
        {t('backToDashboard')}
      </Link>
    </section>
  );
}
