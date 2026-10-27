import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, body, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-md border border-dashed border-line-strong bg-surface p-6 sm:flex-row sm:items-center sm:gap-5">
      <span
        aria-hidden
        className="flex size-14 shrink-0 items-center justify-center rounded-md bg-tint text-primary"
      >
        {icon}
      </span>
      <div className="flex-1">
        <p className="text-lg font-semibold">{title}</p>
        {body ? <p className="text-ink-muted">{body}</p> : null}
      </div>
      {action}
    </div>
  );
}
