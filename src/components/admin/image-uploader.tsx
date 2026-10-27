'use client';

import { UploadSimpleIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { type DragEvent, useId, useRef, useState } from 'react';

import { useToast } from '@/components/ui/toast';
import { useErrorMessage } from '@/lib/admin/use-admin-mutation';
import { cn } from '@/lib/cn';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

interface Upload {
  key: string;
  name: string;
  percent: number;
  error: string | null;
}

export interface ImageUploaderProps {
  label: string;
  /** Sends one file; report 0–100 through onProgress (see uploadWithProgress). */
  upload: (file: File, onProgress: (percent: number) => void) => Promise<unknown>;
  multiple?: boolean;
  /** After each successful upload, e.g. to refetch the record. */
  onUploaded?: () => void;
  disabled?: boolean;
}

/** Drop or pick jpg, png or webp photos up to 5 MB; each file shows its own progress and error. */
export function ImageUploader({
  label,
  upload,
  multiple = true,
  onUploaded,
  disabled,
}: ImageUploaderProps) {
  const t = useTranslations('adminCommon.upload');
  const toast = useToast();
  const errorMessage = useErrorMessage();
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [uploads, setUploads] = useState<Upload[]>([]);

  const patch = (key: string, change: Partial<Upload>) => {
    setUploads((current) =>
      current.map((item) => (item.key === key ? { ...item, ...change } : item)),
    );
  };

  async function send(files: File[]) {
    for (const file of files) {
      const key = `${file.name}-${String(Date.now())}-${String(Math.random())}`;
      const problem = !ACCEPTED.includes(file.type)
        ? t('wrongType')
        : file.size > MAX_BYTES
          ? t('tooBig')
          : null;
      setUploads((current) => [...current, { key, name: file.name, percent: 0, error: problem }]);
      if (problem) continue;
      try {
        await upload(file, (percent) => {
          patch(key, { percent });
        });
        setUploads((current) => current.filter((item) => item.key !== key));
        toast(t('done', { name: file.name }));
        onUploaded?.();
      } catch (error) {
        patch(key, { error: errorMessage(error) });
      }
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setOver(false);
    if (disabled) return;
    const files = [...event.dataTransfer.files];
    void send(multiple ? files : files.slice(0, 1));
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => {
          setOver(false);
        }}
        onDrop={onDrop}
        className={cn(
          'flex flex-col items-center gap-2 rounded-md border-2 border-dashed px-4 py-6 text-center transition-colors',
          over ? 'border-primary bg-tint' : 'border-line-strong bg-rice-50',
        )}
      >
        <UploadSimpleIcon aria-hidden weight="duotone" className="size-8 text-earth-700" />
        <p className="text-sm text-ink">{t('dropHere')}</p>
        <label
          htmlFor={inputId}
          className={cn(
            'inline-flex min-h-11 cursor-pointer items-center rounded-sm border border-line-strong bg-surface px-4 text-sm font-semibold text-ink hover:border-primary hover:text-primary',
            disabled && 'pointer-events-none opacity-55',
          )}
        >
          {label}
        </label>
        <input
          ref={input}
          id={inputId}
          type="file"
          accept={ACCEPTED.join(',')}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(event) => {
            const files = [...(event.target.files ?? [])];
            event.target.value = '';
            void send(files);
          }}
        />
        <p className="text-xs text-ink-muted">{t('rules')}</p>
      </div>
      {uploads.length > 0 ? (
        <ul className="flex flex-col gap-2" aria-live="polite">
          {uploads.map((item) => (
            <li
              key={item.key}
              className="rounded-sm border border-line bg-surface px-3 py-2 text-sm"
            >
              <div className="flex justify-between gap-2">
                <span className="truncate font-medium">{item.name}</span>
                {item.error ? null : <span className="tabular">{item.percent}%</span>}
              </div>
              {item.error ? (
                <p className="font-medium text-danger">{item.error}</p>
              ) : (
                <progress
                  value={item.percent}
                  max={100}
                  aria-label={t('progress', { name: item.name })}
                  className="mt-1 h-2 w-full overflow-hidden rounded-full accent-success"
                />
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
