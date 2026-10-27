/**
 * The API's permission names (backend docs/rbac.md). The API decides access; the admin only uses them to hide or
 * disable what a role cannot do.
 */
export const STAFF_PERMISSIONS = [
  'staff:manage',
  'settings:manage',
  'audit:read',
  'customers:read',
  'customers:write',
  'catalog:write',
  'menus:write',
  'content:write',
  'zones:write',
  'riders:write',
  'bookings:read',
  'bookings:write',
  'orders:read',
  'orders:write',
  'orders:read:today',
  'orders:prepare',
  'deliveries:own',
  'payments:read',
  'payments:write',
  'purchases:write',
  'expenses:write',
  'inventory:read',
  'inventory:write',
  'stock:consume',
  'reports:read',
  'reports:write',
] as const;

export type StaffPermission = (typeof STAFF_PERMISSIONS)[number];

export const STAFF_ROLES = ['SUPER_ADMIN', 'MANAGER', 'ACCOUNTANT', 'KITCHEN', 'RIDER'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

/** True when every listed permission is granted; an empty list needs only a signed-in staff member. */
export function hasPermissions(
  granted: readonly string[],
  required: readonly StaffPermission[] | StaffPermission | undefined,
): boolean {
  if (required === undefined) return true;
  const list = typeof required === 'string' ? [required] : required;
  return list.every((permission) => granted.includes(permission));
}
