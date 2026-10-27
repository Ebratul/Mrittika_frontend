import type { Locale } from './routing';

/**
 * One file per area of the site, so each area's strings change without touching another's. The files are merged
 * into one tree; a top-level namespace must live in exactly one of them (the parity test checks this).
 */
export const MESSAGE_FILES = [
  'site',
  'pages',
  'shop',
  'checkout',
  'admin',
  'admin-orders',
  'admin-accounts',
] as const;

export async function loadMessages(locale: Locale): Promise<Record<string, unknown>> {
  const files = await Promise.all(
    MESSAGE_FILES.map(
      async (file) =>
        (
          (await import(`../../messages/${locale}/${file}.json`)) as {
            default: Record<string, unknown>;
          }
        ).default,
    ),
  );
  return Object.assign({}, ...files) as Record<string, unknown>;
}
