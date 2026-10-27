import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// Staff pages stay out of search results and link previews.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
