import type { paths } from '@/lib/api/schema';

type JsonOf<T> = T extends { content: { 'application/json': infer Body } } ? Body : never;
type Get<P extends keyof paths> = paths[P] extends { get: { responses: { 200: infer R } } }
  ? JsonOf<R>
  : never;
type Body<P extends keyof paths, M extends 'post' | 'put' | 'patch'> =
  paths[P] extends Record<M, { requestBody?: infer R }> ? JsonOf<NonNullable<R>> : never;

export type CashBook = Get<'/api/v1/admin/reports/cash-book'>;
export type CashBookRow = CashBook['rows'][number];
export type CashBookOut = CashBook['out'];
export type DailyAccounts = Get<'/api/v1/admin/reports/daily-accounts'>;
export type DailyAccountsDay = DailyAccounts['days'][number];
export type ProfitLoss = Get<'/api/v1/admin/reports/profit-loss'>;
export type SalesReport = Get<'/api/v1/admin/reports/sales'>;
export type RiderReport = Get<'/api/v1/admin/reports/riders'>;
export type ZoneReport = Get<'/api/v1/admin/reports/zones'>;

export type StockStatement = Get<'/api/v1/admin/inventory/statement'>;
export type StockRow = StockStatement['rows'][number];
export type InventoryItem = Get<'/api/v1/admin/inventory/items'>[number];
export type InventoryItemWrite = Body<'/api/v1/admin/inventory/items', 'post'>;
export type StockMovement = Get<'/api/v1/admin/inventory/movements'>[number];
export type MovementWrite = Body<'/api/v1/admin/inventory/movements', 'post'>;
export type ManualMovementType = MovementWrite['type'];
export type PurchaseCategory = InventoryItem['category'];
export type StockUnit = InventoryItem['unit'];

export type Purchase = Get<'/api/v1/admin/purchases'>['data'][number];
export type PurchaseWrite = Body<'/api/v1/admin/purchases', 'post'>;
export type Supplier = Get<'/api/v1/admin/suppliers'>[number];
export type SupplierWrite = Body<'/api/v1/admin/suppliers', 'post'>;
export type SupplierLedger = Get<'/api/v1/admin/suppliers/{id}/ledger'>;
export type LedgerEntry = SupplierLedger['entries'][number];
export type SupplierPaymentWrite = Body<'/api/v1/admin/suppliers/{id}/payments', 'post'>;
export type PaymentMethod = SupplierPaymentWrite['method'];

export type Expense = Get<'/api/v1/admin/expenses'>['data'][number];
export type ExpenseWrite = Body<'/api/v1/admin/expenses', 'post'>;
export type ExpenseCategory = Get<'/api/v1/admin/expenses/categories'>[number];
export type ExpenseCategoryCode = ExpenseCategory['code'];
export type RecurringExpense = Get<'/api/v1/admin/expenses/recurring'>[number];
export type RecurringExpenseWrite = Body<'/api/v1/admin/expenses/recurring', 'post'>;
export type RecurringFrequency = RecurringExpense['frequency'];
export type RiderPayout = Get<'/api/v1/admin/rider-payouts'>['data'][number];
export type RiderPayoutWrite = Body<'/api/v1/admin/rider-payouts', 'post'>;

export type StaffMember = Get<'/api/v1/admin/staff'>['data'][number];
export type StaffCreate = Body<'/api/v1/admin/staff', 'post'>;
export type StaffUpdate = Body<'/api/v1/admin/staff/{id}', 'patch'>;
export type AuditEntry = Get<'/api/v1/admin/audit'>['data'][number];
