'use client';

import { XIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { type ReactNode, type SubmitEvent, useEffect, useId, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';

export interface FormSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  submitLabel: string;
  busy?: boolean;
  children: ReactNode;
}

/**
 * A form in a sheet from the right (full width on phones), for creating or editing one record without leaving the
 * list. A native modal <dialog>: focus trap, Escape and the inert page come from the browser.
 */
export function FormSheet({
  open,
  onClose,
  title,
  description,
  onSubmit,
  submitLabel,
  busy = false,
  children,
}: FormSheetProps) {
  const t = useTranslations('adminCommon');
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className="my-0 mr-0 ml-auto h-dvh max-h-dvh w-[min(40rem,100vw)] max-w-none flex-col bg-surface p-0 text-ink shadow-overlay open:flex backdrop:bg-earth-950/45"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(event);
        }}
        noValidate
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line py-3 pr-2 pl-5">
          <div>
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            {description ? <p className="text-sm text-ink-muted">{description}</p> : null}
          </div>
          <IconButton
            label={t('close')}
            icon={<XIcon aria-hidden className="size-5" />}
            onClick={() => ref.current?.close()}
          />
        </div>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">{children}</div>
        <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
          <Button variant="ghost" onClick={() => ref.current?.close()}>
            {t('cancel')}
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? t('saving') : submitLabel}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
