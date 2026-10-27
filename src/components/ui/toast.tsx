'use client';

import { CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { createContext, type ReactNode, use, useCallback, useMemo, useRef, useState } from 'react';

import { cn } from '@/lib/cn';

type ToastTone = 'success' | 'danger';
interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
}

const TOAST_DURATION_MS = 4000;

const ToastContext = createContext<((text: string, tone?: ToastTone) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const t = useTranslations('common');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const nextId = useRef(0);

  const show = useCallback((text: string, tone: ToastTone = 'success') => {
    nextId.current += 1;
    const id = nextId.current;
    setToasts((current) => [...current, { id, text, tone }]);
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, TOAST_DURATION_MS);
  }, []);
  const value = useMemo(() => show, [show]);

  return (
    <ToastContext value={value}>
      {children}
      <div
        role="status"
        aria-label={t('notificationRegion')}
        className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex flex-col items-center gap-2 sm:bottom-6"
      >
        {toasts.map((toast) => {
          const Icon = toast.tone === 'success' ? CheckCircleIcon : WarningCircleIcon;
          return (
            <p
              key={toast.id}
              className={cn(
                'pointer-events-auto flex min-h-12 w-full max-w-sm items-center gap-3 rounded-sm px-4 py-2.5',
                'bg-earth-900 text-rice-50 shadow-overlay',
              )}
            >
              <Icon
                aria-hidden
                weight="duotone"
                className={cn(
                  'size-5 shrink-0',
                  toast.tone === 'success' ? 'text-leaf-300' : 'text-red-50',
                )}
              />
              <span className="text-sm font-medium">{toast.text}</span>
            </p>
          );
        })}
      </div>
    </ToastContext>
  );
}

export function useToast() {
  const show = use(ToastContext);
  if (!show) throw new Error('useToast must be used inside <ToastProvider>');
  return show;
}
