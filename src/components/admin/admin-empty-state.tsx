import { TrayIcon } from '@phosphor-icons/react/ssr';
import type { ReactNode } from 'react';

import { EmptyState } from '@/components/ui/empty-state';

/** The shared empty state with the admin's default tray icon. */
export function AdminEmptyState({
  title,
  body,
  action,
  icon,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <EmptyState
      icon={icon ?? <TrayIcon aria-hidden weight="duotone" className="size-7" />}
      title={title}
      body={body}
      action={action}
    />
  );
}
