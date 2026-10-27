import { redirect } from '@/i18n/navigation';
import { staticLocale } from '@/i18n/static-locale';
import { Routes } from '@/lib/routes';

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** The menu's "ডালা" link is the dala category; a persons choice from the home page comes along. */
export default async function DalaPage({ params, searchParams }: Props) {
  const locale = staticLocale((await params).locale);
  const { persons } = await searchParams;
  const query = typeof persons === 'string' ? `?persons=${encodeURIComponent(persons)}` : '';
  redirect({ href: `${Routes.category('dala')}${query}`, locale });
}
