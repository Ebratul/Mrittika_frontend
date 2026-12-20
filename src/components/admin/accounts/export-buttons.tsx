'use client';

import { FilePdfIcon, FileXlsIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { downloadExport, type ExportFormat } from '@/lib/admin/accounts/download';
import { useErrorMessage } from '@/lib/admin/use-admin-mutation';

interface ExportButtonsProps {
  formats: readonly ExportFormat[];
  /** Fetches the file through the admin client with `parseAs: 'blob'`. */
  request: (format: ExportFormat) => Promise<{ data?: Blob; error?: unknown; response: Response }>;
  /** `cash-book-2026-10-27`: the server's own name, used when its header cannot be read. */
  baseName: string;
}

/** Excel and PDF downloads of a report, with the bearer token, saved under the server's file name. */
export function ExportButtons({ formats, request, baseName }: ExportButtonsProps) {
  const t = useTranslations('adminAccounts.export');
  const toast = useToast();
  const message = useErrorMessage();
  const [busy, setBusy] = useState<ExportFormat | null>(null);

  async function download(format: ExportFormat) {
    setBusy(format);
    try {
      const name = await downloadExport(() => request(format), `${baseName}.${format}`);
      toast(t('saved', { name }));
    } catch (error) {
      toast(message(error), 'danger');
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {formats.map((format) => (
        <Button
          key={format}
          variant="secondary"
          disabled={busy !== null}
          onClick={() => {
            void download(format);
          }}
        >
          {format === 'xlsx' ? (
            <FileXlsIcon aria-hidden weight="duotone" className="size-5" />
          ) : (
            <FilePdfIcon aria-hidden weight="duotone" className="size-5" />
          )}
          {busy === format ? t('working') : t(format)}
        </Button>
      ))}
    </>
  );
}
