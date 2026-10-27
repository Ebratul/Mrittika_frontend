import { type NextRequest, NextResponse } from 'next/server';

import { LOCALES } from '@/i18n/routing';

/** Non-secret hint the API sets next to the httpOnly mcs_rt cookie, which the website cannot see. */
export const STAFF_HINT_COOKIE = 'mcs_staff';

const ADMIN_PAGE = new RegExp(`^/(${LOCALES.join('|')})/admin(/.*)?$`);

/**
 * Sends visitors without a staff session hint to the admin login, remembering where they were going. Hiding pages
 * is not access control: the API checks every request (401/403); this only spares a flash of the admin shell.
 */
export function adminGuard(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;
  const match = ADMIN_PAGE.exec(pathname);
  if (!match) return null;
  const [, locale, rest = ''] = match;
  if (rest === '/login' || rest.startsWith('/login/')) return null;
  if (request.cookies.get(STAFF_HINT_COOKIE)?.value) return null;
  const login = request.nextUrl.clone();
  login.pathname = `/${locale ?? 'bn'}/admin/login`;
  login.search = '';
  login.searchParams.set('next', `/admin${rest}${search}`);
  return NextResponse.redirect(login);
}
