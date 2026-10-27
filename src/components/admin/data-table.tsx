'use client';

import {
  ArrowDownIcon,
  ArrowsDownUpIcon,
  ArrowUpIcon,
  CaretLeftIcon,
  CaretRightIcon,
  DownloadSimpleIcon,
  MagnifyingGlassIcon,
} from '@phosphor-icons/react/ssr';
import {
  type ColumnDef,
  type RowData,
  rowSelectionFeature,
  type RowSelectionState,
  rowSortingFeature,
  type SortingState,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { useFormatter, useTranslations } from 'next-intl';
import { type ReactNode, useId, useMemo, useState } from 'react';

import { IconButton } from '@/components/ui/icon-button';
import { Skeleton } from '@/components/ui/skeleton';
import { downloadCsv, toCsv } from '@/lib/admin/csv';
import { cn } from '@/lib/cn';

const features = tableFeatures({ rowSortingFeature, rowSelectionFeature });

export interface DataTableColumn<T> {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** The column can be sorted; the API must accept its id as the sort key. */
  sortable?: boolean;
  /** The value written to the CSV export; columns without it are left out. */
  csv?: (row: T) => string | number | boolean | null | undefined;
  align?: 'start' | 'end';
  /** Hidden below the sm breakpoint, to keep phone tables to the columns that matter. */
  hideOnMobile?: boolean;
}

export interface DataTableSort {
  id: string;
  desc: boolean;
}

export interface DataTablePagination {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export interface DataTableProps<T extends RowData> {
  /** Names the table for screen readers; shown above it only to them. */
  caption: string;
  columns: readonly DataTableColumn<T>[];
  rows: readonly T[];
  getRowId: (row: T) => string;
  isLoading?: boolean;
  /** Server pagination; without it every row is shown. */
  pagination?: DataTablePagination;
  sort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  /** Search box value and setter; the caller debounces and sends it to the API. */
  search?: { value: string; onChange: (value: string) => void; label: string };
  /** Filters and other controls shown next to the search box. */
  toolbar?: ReactNode;
  /** Turns on the selection column; the bar renders when at least one row is selected. */
  bulkActions?: (selected: T[], clearSelection: () => void) => ReactNode;
  /** File name for the CSV of the rows on screen; no button without it. */
  csvFilename?: string;
  /** Columns for the CSV when it should hold more than the screen shows; defaults to `columns`. */
  csvColumns?: readonly DataTableColumn<T>[];
  empty?: ReactNode;
}

/**
 * The admin's list view: TanStack Table for sorting and selection state, the API for the data. Pagination, sorting
 * and search are server-side, so the table only ever holds one page.
 */
export function DataTable<T extends RowData>({
  caption,
  columns,
  rows,
  getRowId,
  isLoading = false,
  pagination,
  sort = null,
  onSortChange,
  search,
  toolbar,
  bulkActions,
  csvFilename,
  csvColumns: exportColumns,
  empty,
}: DataTableProps<T>) {
  const t = useTranslations('adminCommon');
  const format = useFormatter();
  const searchId = useId();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const sorting = useMemo<SortingState>(() => (sort ? [sort] : []), [sort]);

  const tableColumns = useMemo<ColumnDef<typeof features, T>[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        header: column.header,
        enableSorting: Boolean(column.sortable && onSortChange),
        cell: ({ row }) => column.cell(row.original),
      })),
    [columns, onSortChange],
  );
  const data = useMemo(() => [...rows], [rows]);

  const table = useTable({
    features,
    columns: tableColumns,
    data,
    getRowId: (row) => getRowId(row),
    manualSorting: true,
    enableRowSelection: Boolean(bulkActions),
    state: { sorting, rowSelection },
    onRowSelectionChange: setRowSelection,
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      onSortChange?.(next[0] ?? null);
    },
  });

  // A new page or search is a new set of rows; a selection from the last one would act on rows nobody sees.
  const [selectionRows, setSelectionRows] = useState(rows);
  if (selectionRows !== rows) {
    setSelectionRows(rows);
    setRowSelection({});
  }

  const selected = table.getSelectedRowModel().rows.map((row) => row.original);
  const clear = () => {
    setRowSelection({});
  };
  const columnById = new Map(columns.map((column) => [column.id, column]));
  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.total / pagination.pageSize))
    : 1;
  const csvColumns = (exportColumns ?? columns).flatMap((column) =>
    column.csv ? [{ header: column.header, value: column.csv }] : [],
  );

  return (
    <div className="flex flex-col gap-3">
      {search || toolbar || csvFilename ? (
        <div className="flex flex-wrap items-end gap-3">
          {search ? (
            <div className="relative w-full sm:w-72">
              <label htmlFor={searchId} className="sr-only">
                {search.label}
              </label>
              <MagnifyingGlassIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-muted"
              />
              <input
                id={searchId}
                type="search"
                value={search.value}
                placeholder={search.label}
                onChange={(event) => {
                  search.onChange(event.target.value);
                }}
                className="min-h-11 w-full rounded-sm border border-line-strong bg-surface pr-3 pl-10 text-base text-ink placeholder:text-ink-muted focus-visible:border-primary"
              />
            </div>
          ) : null}
          {toolbar}
          {csvFilename && csvColumns.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                downloadCsv(csvFilename, toCsv(rows, csvColumns));
              }}
              className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-sm border border-line-strong bg-surface px-3 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
            >
              <DownloadSimpleIcon aria-hidden weight="duotone" className="size-5" />
              {t('exportCsv')}
            </button>
          ) : null}
        </div>
      ) : null}

      {bulkActions && selected.length > 0 ? (
        <div
          role="region"
          aria-label={t('bulkActions')}
          className="flex flex-wrap items-center gap-3 rounded-sm border border-line bg-tint px-3 py-2"
        >
          <span className="text-sm font-semibold">
            {t('selectedCount', { count: selected.length })}
          </span>
          {bulkActions(selected, clear)}
          <button
            type="button"
            onClick={clear}
            className="ml-auto min-h-11 rounded-sm px-3 text-sm font-semibold text-ink hover:bg-surface"
          >
            {t('clearSelection')}
          </button>
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-md border border-line bg-surface">
        <table className="w-full border-collapse text-sm" aria-busy={isLoading}>
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-rice-100 text-left">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {bulkActions ? (
                  <th scope="col" className="w-12 px-3 py-2">
                    <input
                      type="checkbox"
                      aria-label={t('selectAll')}
                      checked={table.getIsAllRowsSelected()}
                      ref={(element) => {
                        if (element) element.indeterminate = table.getIsSomeRowsSelected();
                      }}
                      onChange={() => {
                        table.toggleAllRowsSelected();
                      }}
                      className="size-5 accent-primary"
                    />
                  </th>
                ) : null}
                {group.headers.map((header) => {
                  const spec = columnById.get(header.column.id);
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={
                        sorted === 'asc'
                          ? 'ascending'
                          : sorted === 'desc'
                            ? 'descending'
                            : undefined
                      }
                      className={cn(
                        'px-3 py-2 font-semibold whitespace-nowrap text-ink',
                        spec?.align === 'end' && 'text-right',
                        spec?.hideOnMobile && 'hidden sm:table-cell',
                      )}
                    >
                      {header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={() => {
                            header.column.toggleSorting(sorted === 'asc');
                          }}
                          className="inline-flex min-h-11 items-center gap-1.5 hover:text-primary"
                        >
                          {spec?.header}
                          {sorted === 'asc' ? (
                            <ArrowUpIcon aria-hidden className="size-4" />
                          ) : sorted === 'desc' ? (
                            <ArrowDownIcon aria-hidden className="size-4" />
                          ) : (
                            <ArrowsDownUpIcon aria-hidden className="size-4 text-ink-muted" />
                          )}
                        </button>
                      ) : (
                        spec?.header
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {isLoading && rows.length === 0
              ? Array.from({ length: 4 }, (_, index) => (
                  <tr key={index} className="border-t border-line">
                    <td colSpan={columns.length + (bulkActions ? 1 : 0)} className="px-3 py-3">
                      <Skeleton className="h-6 w-full" />
                    </td>
                  </tr>
                ))
              : table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className={cn(
                      'border-t border-line align-middle',
                      row.getIsSelected() ? 'bg-tint' : 'hover:bg-rice-50',
                    )}
                  >
                    {bulkActions ? (
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          aria-label={t('selectRow')}
                          checked={row.getIsSelected()}
                          onChange={() => {
                            row.toggleSelected();
                          }}
                          className="size-5 accent-primary"
                        />
                      </td>
                    ) : null}
                    {row.getAllCells().map((cell) => {
                      const spec = columnById.get(cell.column.id);
                      return (
                        <td
                          key={cell.id}
                          className={cn(
                            'px-3 py-2',
                            spec?.align === 'end' && 'text-right tabular',
                            spec?.hideOnMobile && 'hidden sm:table-cell',
                          )}
                        >
                          <table.FlexRender cell={cell} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
          </tbody>
        </table>
        {!isLoading && rows.length === 0 ? <div className="p-4">{empty}</div> : null}
      </div>

      {pagination && totalPages > 1 ? (
        <nav aria-label={t('pagination')} className="flex items-center justify-end gap-2">
          <span className="text-sm text-ink-muted tabular">
            {t('pageOf', { page: pagination.page, total: totalPages })}
          </span>
          <IconButton
            label={t('previousPage')}
            icon={<CaretLeftIcon aria-hidden className="size-5" />}
            disabled={pagination.page <= 1}
            onClick={() => {
              pagination.onPageChange(pagination.page - 1);
            }}
            className="border border-line-strong"
          />
          <IconButton
            label={t('nextPage')}
            icon={<CaretRightIcon aria-hidden className="size-5" />}
            disabled={pagination.page >= totalPages}
            onClick={() => {
              pagination.onPageChange(pagination.page + 1);
            }}
            className="border border-line-strong"
          />
        </nav>
      ) : null}
      {pagination ? (
        <p className="sr-only" aria-live="polite">
          {t('rowsTotal', { count: format.number(pagination.total) })}
        </p>
      ) : null}
    </div>
  );
}
