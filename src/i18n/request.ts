import { getRequestConfig } from 'next-intl/server';

import { loadMessages } from './messages';
import { isLocale, routing } from './routing';

// requestLocale's replacement, next/root-params, is still behind experimental.rootParams in Next 16.4.
// eslint-disable-next-line @typescript-eslint/no-deprecated
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = requested && isLocale(requested) ? requested : routing.defaultLocale;
  return { locale, messages: await loadMessages(locale), timeZone: 'Asia/Dhaka' };
});
