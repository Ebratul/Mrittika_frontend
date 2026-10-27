'use client';

import { cn } from '@/lib/cn';

interface SegmentedControlProps<T extends string> {
  legend: string;
  name: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Lets choosing the selected option again clear it; a radio cannot be unchecked on its own. */
  onClear?: () => void;
  className?: string;
}

/** Native radios underneath, so arrow keys and screen readers behave as they do for any radio group. */
export function SegmentedControl<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  onClear,
  className,
}: SegmentedControlProps<T>) {
  return (
    <fieldset className={cn('min-w-0', className)}>
      <legend className="mb-2 text-sm font-semibold text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-1 rounded-sm border border-line-strong bg-surface p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'relative flex min-h-11 min-w-11 flex-1 cursor-pointer items-center justify-center rounded-sm px-3',
              'text-base font-semibold tabular transition-colors duration-150',
              'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-focus',
              option.value === value ? 'bg-primary text-on-primary' : 'text-ink hover:bg-tint',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => {
                onChange(option.value);
              }}
              // A click on the checked radio fires no change event, so the second tap is caught here.
              onClick={() => {
                if (onClear && option.value === value) onClear();
              }}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
