'use client';

import { XIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useId, useRef } from 'react';

import { cn } from '@/lib/cn';

import { IconButton } from './icon-button';

export type OverlayPlacement = 'center' | 'start' | 'end' | 'bottom';

const PLACEMENT: Record<OverlayPlacement, string> = {
  center: 'm-auto rounded-md',
  start: 'my-0 mr-auto ml-0 h-dvh max-h-dvh w-[min(22rem,88vw)]',
  end: 'my-0 mr-0 ml-auto h-dvh max-h-dvh w-[min(24rem,92vw)]',
  bottom: 'mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-2xl rounded-t-md',
};

export interface OverlayProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** A centred dialog with room for a photo beside its text. */
  wide?: boolean;
}

/**
 * The native <dialog> gives focus trapping, Escape, the inert background and the top layer for free; React only
 * mirrors `open` into showModal()/close().
 */
export function Overlay({
  open,
  onClose,
  title,
  children,
  footer,
  wide = false,
  placement,
}: OverlayProps & { placement: OverlayPlacement }) {
  const t = useTranslations('common');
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
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className={cn(
        'flex-col bg-surface p-0 text-ink shadow-overlay open:flex',
        'max-w-none overflow-hidden backdrop:bg-earth-950/45',
        PLACEMENT[placement],
        placement === 'center' &&
          (wide ? 'w-[min(56rem,calc(100vw-2rem))]' : 'w-[min(32rem,calc(100vw-2rem))]'),
      )}
    >
      <div className="flex items-center justify-between gap-4 border-b border-line py-2 pr-2 pl-5">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        <IconButton
          label={t('close')}
          icon={<XIcon aria-hidden className="size-5" />}
          onClick={() => ref.current?.close()}
        />
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      {footer ? <div className="border-t border-line px-5 py-4">{footer}</div> : null}
    </dialog>
  );
}
