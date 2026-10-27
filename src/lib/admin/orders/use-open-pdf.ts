'use client';

import { useCallback, useState } from 'react';

import { useToast } from '@/components/ui/toast';
import { useErrorMessage } from '@/lib/admin/use-admin-mutation';

import { explainRefusal } from './domain-errors';
import { openPdf, type PdfDocument } from './pdf';
import { useRefusalMessage } from './use-order-actions';

/** Opens an invoice or ticket PDF, with a toast when the API cannot make it. */
export function useOpenPdf() {
  const toast = useToast();
  const message = useErrorMessage();
  const refusal = useRefusalMessage();
  const [busy, setBusy] = useState(false);
  const open = useCallback(
    (document: PdfDocument) => {
      setBusy(true);
      void explainRefusal(() => openPdf(document), refusal)
        .catch((error: unknown) => {
          toast(message(error), 'danger');
        })
        .finally(() => {
          setBusy(false);
        });
    },
    [toast, message, refusal],
  );
  return { open, busy };
}
