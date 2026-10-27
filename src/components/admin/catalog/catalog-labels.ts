import type { StatusTone } from '@/components/admin/status-pill';
import type { StockStatus } from '@/lib/admin/api-types';

export const STOCK_TONE: Record<StockStatus, StatusTone> = {
  IN_STOCK: 'success',
  OUT_OF_STOCK: 'danger',
  PREORDER: 'warning',
};
