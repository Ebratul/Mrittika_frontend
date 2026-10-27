'use client';

import { useQuery } from '@tanstack/react-query';

import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

import { adminKeys } from './query-keys';

/** Every category, active or not; shared by the product list, the product form and the categories page. */
export function useAdminCategories() {
  return useQuery({
    queryKey: adminKeys.list('categories'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/categories')),
  });
}
