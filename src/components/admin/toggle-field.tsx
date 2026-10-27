'use client';

import { useId } from 'react';

interface ToggleFieldProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

/** A labelled on/off switch built on a native checkbox, so it works with the keyboard and screen readers. */
export function ToggleField({ label, hint, checked, onChange, disabled }: ToggleFieldProps) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(event) => {
          onChange(event.target.checked);
        }}
        className="peer mt-0.5 h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full border border-line-strong bg-stone-200 transition-colors duration-150 checked:border-success checked:bg-success disabled:cursor-not-allowed disabled:opacity-55 relative before:absolute before:top-0.5 before:left-0.5 before:size-[1.125rem] before:rounded-full before:bg-surface before:transition-transform before:duration-150 checked:before:translate-x-5"
      />
      <label htmlFor={id} className="flex min-h-7 cursor-pointer flex-col text-sm">
        <span className="font-semibold text-ink">{label}</span>
        {hint ? (
          <span id={`${id}-hint`} className="text-ink-muted">
            {hint}
          </span>
        ) : null}
      </label>
    </div>
  );
}
