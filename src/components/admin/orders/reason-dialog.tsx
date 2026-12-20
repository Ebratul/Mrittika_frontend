'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

interface ReasonDialogProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

/** Asks for the reason a cancellation or block needs before it is sent. */
export function ReasonDialog({
  open,
  title,
  body,
  confirmLabel,
  busy = false,
  onConfirm,
  onClose,
}: ReasonDialogProps) {
  const t = useTranslations('adminOrders');
  const common = useTranslations('adminCommon');
  const [reason, setReason] = useState('');
  const [shown, setShown] = useState(false);
  const error = shown && reason.trim() === '' ? common('form.required') : undefined;
  const close = () => {
    setReason('');
    setShown(false);
    onClose();
  };
  return (
    <Dialog
      open={open}
      onClose={close}
      title={title}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={close}>
            {common('cancel')}
          </Button>
          <Button
            variant="danger"
            disabled={busy}
            onClick={() => {
              setShown(true);
              if (reason.trim() !== '') onConfirm(reason.trim());
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        <p className="text-ink">{body}</p>
        <Textarea
          label={t('reason')}
          required
          maxLength={500}
          value={reason}
          error={error}
          onChange={(event) => {
            setReason(event.target.value);
          }}
        />
      </div>
    </Dialog>
  );
}
