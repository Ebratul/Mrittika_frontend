import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
}

/** The label, hint and error around a form control; the ids tie them to the control for screen readers. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-sm text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function describedBy(id: string, { hint, error }: Pick<FieldProps, 'hint' | 'error'>) {
  if (error) return `${id}-error`;
  return hint ? `${id}-hint` : undefined;
}

export const controlClasses = (invalid: boolean, className?: string) =>
  cn(
    'w-full rounded-sm border bg-surface px-3 text-base text-ink placeholder:text-ink-muted',
    'transition-colors focus-visible:border-primary',
    invalid ? 'border-danger' : 'border-line-strong hover:border-ink-muted',
    className,
  );
