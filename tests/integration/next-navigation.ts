import { vi } from 'vitest';

/** The App Router hooks that next-intl's navigation wraps; tests read `router.push` calls. */
export const router = {
  push: vi.fn(),
  replace: vi.fn(),
  prefetch: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
};

export const navigation = {
  pathname: '/bn',
};

export const nextNavigationMock = {
  useRouter: () => router,
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({ locale: navigation.pathname.split('/')[1] ?? 'bn' }),
  redirect: vi.fn(),
  permanentRedirect: vi.fn(),
  notFound: vi.fn(),
};
