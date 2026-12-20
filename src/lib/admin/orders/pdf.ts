'use client';

import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

export type PdfDocument =
  | { kind: 'invoice'; orderId: string }
  | { kind: 'ticket'; orderId: string }
  | { kind: 'kitchenTicket'; orderId: string };

async function fetchPdf(document: PdfDocument): Promise<Blob> {
  const params = { path: { id: document.orderId } };
  if (document.kind === 'invoice')
    return unwrap(
      await adminApi.GET('/api/v1/admin/orders/{id}/invoice.pdf', { params, parseAs: 'blob' }),
    );
  if (document.kind === 'ticket')
    return unwrap(
      await adminApi.GET('/api/v1/admin/orders/{id}/kitchen-ticket.pdf', {
        params,
        parseAs: 'blob',
      }),
    );
  return unwrap(
    await adminApi.GET('/api/v1/kitchen/orders/{id}/ticket.pdf', { params, parseAs: 'blob' }),
  );
}

/**
 * The PDF routes need the staff token, so a plain link cannot open them: the file is fetched and shown from a blob
 * URL. The tab is opened before the request so the popup blocker sees it as part of the click.
 */
export async function openPdf(document: PdfDocument): Promise<void> {
  const tab = window.open('', '_blank');
  try {
    const blob = await fetchPdf(document);
    const url = URL.createObjectURL(blob);
    if (tab) tab.location.href = url;
    else window.location.assign(url);
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60_000);
  } catch (error) {
    tab?.close();
    throw error;
  }
}
