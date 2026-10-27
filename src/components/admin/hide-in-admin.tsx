'use client';

import type { ReactNode } from 'react';

import { usePathname } from '@/i18n/navigation';

/** The shop's header and footer stay off the admin, which brings its own shell. */
export function HideInAdmin({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return null;
  return children;
}
