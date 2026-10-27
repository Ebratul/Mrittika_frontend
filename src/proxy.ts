import type { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';

import { routing } from './i18n/routing';
import { adminGuard } from './lib/admin/guard';

const intl = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  return adminGuard(request) ?? intl(request);
}

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
