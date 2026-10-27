'use client';

import { useQuery } from '@tanstack/react-query';

import { dhakaDay, shiftDay } from '@/lib/admin/dates';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

/** Active stock items, for purchase lines and stock entries. */
export function useInventoryItems(includeInactive = false) {
  return useQuery({
    queryKey: adminKeys.list('inventory-items', { includeInactive }),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/inventory/items', {
          params: { query: { includeInactive: includeInactive ? 'true' : 'false' } },
        }),
      ),
    staleTime: 60_000,
  });
}

export function useSuppliers() {
  return useQuery({
    queryKey: adminKeys.list('suppliers'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/suppliers')),
    staleTime: 60_000,
  });
}

export function useExpenseCategories() {
  return useQuery({
    queryKey: adminKeys.list('expense-categories'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/expenses/categories')),
    staleTime: 10 * 60_000,
  });
}

export interface RiderOption {
  id: string;
  name: string;
}

/**
 * Riders to pay. The rider list needs riders:write, which an accountant lacks; for them the riders who delivered
 * in the last 60 days (the rider report, reports:read) stand in.
 */
export function useRiderOptions() {
  const { can } = useStaffSession();
  const full = can('riders:write');
  return useQuery({
    queryKey: adminKeys.list('rider-options', { full }),
    queryFn: async (): Promise<RiderOption[]> => {
      if (full) {
        const riders = unwrap(await adminApi.GET('/api/v1/admin/riders'));
        return riders.map((rider) => ({ id: rider.id, name: rider.name }));
      }
      const today = dhakaDay();
      const report = unwrap(
        await adminApi.GET('/api/v1/admin/reports/riders', {
          params: { query: { from: shiftDay(today, -60), to: today } },
        }),
      );
      return report.riders.map((rider) => ({ id: rider.riderId, name: rider.name }));
    },
    staleTime: 5 * 60_000,
  });
}
