'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/button';
import type { StaffPermission } from '@/lib/admin/permissions';
import { useStaffSession } from '@/lib/admin/staff-session';

type Required = StaffPermission | readonly StaffPermission[];

/** Renders its children only for roles with the permission. Hiding is for clarity; the API still decides. */
export function Can({ permission, children }: { permission: Required; children: ReactNode }) {
  const { can } = useStaffSession();
  return can(permission) ? children : null;
}

interface PermissionButtonProps {
  permission: Required;
  /** `hide` leaves the button out; `disable` shows it greyed with the reason as its description. */
  whenDenied?: 'hide' | 'disable';
  variant?: ButtonVariant;
  size?: ButtonSize;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function PermissionButton({
  permission,
  whenDenied = 'hide',
  disabled,
  children,
  ...props
}: PermissionButtonProps) {
  const t = useTranslations('adminCommon');
  const { can } = useStaffSession();
  const allowed = can(permission);
  if (!allowed && whenDenied === 'hide') return null;
  return (
    <Button
      {...props}
      disabled={Boolean(disabled) || !allowed}
      title={allowed ? undefined : t('notAllowed')}
    >
      {children}
    </Button>
  );
}
