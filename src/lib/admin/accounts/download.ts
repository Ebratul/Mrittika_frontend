'use client';

import { unwrap } from '@/lib/api/errors';

export type ExportFormat = 'xlsx' | 'pdf';

/** The file name from `Content-Disposition: attachment; filename="cash-book-2026-10-27.xlsx"`. */
export function fileNameFrom(disposition: string | null): string | null {
  if (!disposition) return null;
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(disposition);
  if (encoded?.[1]) return decodeURIComponent(encoded[1]);
  const plain = /filename="?([^";]+)"?/i.exec(disposition);
  return plain?.[1] ?? null;
}

function saveBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

/**
 * Saves a report file fetched through the typed admin client (bearer token and one refresh included). The server's
 * file name wins; the fallback, the same `<report>-<day>` pattern, covers a browser that cannot read the header.
 */
export async function downloadExport(
  request: () => Promise<{ data?: Blob; error?: unknown; response: Response }>,
  fallbackName: string,
): Promise<string> {
  const result = await request();
  const blob = unwrap(result);
  const name = fileNameFrom(result.response.headers.get('Content-Disposition')) ?? fallbackName;
  saveBlob(blob, name);
  return name;
}
