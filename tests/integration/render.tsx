import { render } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactElement } from 'react';

import { Providers } from '@/components/providers';
import type { Locale } from '@/i18n/routing';

import { readMessages } from '../messages';
import { navigation } from './next-navigation';

const MESSAGES = { bn: readMessages('bn'), en: readMessages('en') } as const;

/** Renders with the same providers as the app layout, in the given locale. */
export function renderWithProviders(ui: ReactElement, { locale = 'bn' }: { locale?: Locale } = {}) {
  navigation.pathname = `/${locale}`;
  return render(
    <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]} timeZone="Asia/Dhaka">
      <Providers>{ui}</Providers>
    </NextIntlClientProvider>,
  );
}
