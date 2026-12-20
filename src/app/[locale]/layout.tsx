import '@/styles/globals.css';

import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { HideInAdmin } from '@/components/admin/hide-in-admin';
import { Providers } from '@/components/providers';
import { FloatingContact } from '@/components/site/floating-contact';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { TopBar } from '@/components/site/top-bar';
import { routing } from '@/i18n/routing';
import { staticLocale } from '@/i18n/static-locale';
import { getShellData } from '@/lib/api/public';
import { cn } from '@/lib/cn';

import { anekBangla, fraunces, manrope, tiroBangla } from '../fonts';

interface LayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Pick<LayoutProps, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    title: { default: t('title'), template: `%s · ${t('title')}` },
    description: t('description'),
    icons: {
      icon: { url: '/icon.svg', type: 'image/svg+xml' },
      apple: '/icons/apple-touch-icon.png',
    },
    manifest: '/manifest.webmanifest',
  };
}

// The browser chrome matches the page background (rice-50); metadata cannot read CSS variables.
export const viewport: Viewport = { themeColor: '#fbf7f0', width: 'device-width', initialScale: 1 };

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const locale = staticLocale((await params).locale);

  const [t, { profile, categories, chat }] = await Promise.all([
    getTranslations({ locale, namespace: 'common' }),
    getShellData(locale),
  ]);
  const phone = profile?.phones[0] ?? null;

  return (
    <html
      lang={locale}
      className={cn(fraunces.variable, manrope.variable, tiroBangla.variable, anekBangla.variable)}
    >
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <Providers>
            <a
              href="#main"
              className="sr-only z-50 rounded-sm bg-primary px-4 py-3 font-semibold text-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
            >
              {t('skipToContent')}
            </a>
            <HideInAdmin>
              <TopBar phone={phone} />
              <SiteHeader categories={categories} />
            </HideInAdmin>
            <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
              {children}
            </main>
            <HideInAdmin>
              <SiteFooter
                profile={profile}
                categories={categories}
                year={new Date().getFullYear()}
              />
              <FloatingContact phone={phone} whatsapp={profile?.whatsapp ?? null} chat={chat} />
            </HideInAdmin>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
