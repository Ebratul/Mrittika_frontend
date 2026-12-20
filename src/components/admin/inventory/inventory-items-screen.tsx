'use client';

import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { FilterSelect } from '@/components/admin/accounts/range-filter';
import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { Can, PermissionButton } from '@/components/admin/can';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { FormSheet } from '@/components/admin/form-sheet';
import { MoneyInput } from '@/components/admin/money-input';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { ToggleField } from '@/components/admin/toggle-field';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { oneOf, PURCHASE_CATEGORIES, STOCK_UNITS } from '@/lib/admin/accounts/enums';
import { cleanQuantity, quantityError } from '@/lib/admin/accounts/quantity';
import { useInventoryItems } from '@/lib/admin/accounts/queries';
import type {
  InventoryItem,
  InventoryItemWrite,
  PurchaseCategory,
  StockUnit,
} from '@/lib/admin/accounts/types';
import { useFieldMessage } from '@/lib/admin/accounts/use-field-message';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { isClean, requiredAmount, requiredText } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { fromPaisa, toPaisa } from '@/lib/format';

function ItemSheet({ item, onClose }: { item: InventoryItem | null; onClose: () => void }) {
  const t = useTranslations('adminInventory.items');
  const labels = useTranslations('adminAccounts');
  const common = useTranslations('adminCommon');
  const message = useFieldMessage();
  const [nameBn, setNameBn] = useState(item?.nameBn ?? '');
  const [nameEn, setNameEn] = useState(item?.nameEn ?? '');
  const [category, setCategory] = useState<PurchaseCategory>(item?.category ?? 'GROCERY');
  const [unit, setUnit] = useState<StockUnit>(item?.unit ?? 'KG');
  const [unitCost, setUnitCost] = useState<number | null>(item ? toPaisa(item.unitCost) : null);
  const [reorderLevel, setReorderLevel] = useState(
    item?.reorderLevel ? item.reorderLevel.replace(/\.?0+$/, '') : '',
  );
  const [isActive, setIsActive] = useState(item?.isActive ?? true);
  const [shown, setShown] = useState(false);
  const errors = {
    nameBn: requiredText(nameBn, 120),
    nameEn: requiredText(nameEn, 120),
    unitCost: requiredAmount(unitCost),
    reorderLevel: reorderLevel.trim() === '' ? undefined : quantityError(reorderLevel),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const save = useAdminMutation({
    mutationFn: async (body: InventoryItemWrite) =>
      item
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/inventory/items/{id}', {
              params: { path: { id: item.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/inventory/items', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('inventory-items'), adminKeys.resource('stock')],
    onSuccess: onClose,
  });
  return (
    <FormSheet
      open
      onClose={onClose}
      title={item ? t('edit') : t('new')}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors) || unitCost === null) return;
        save.mutate({
          nameBn: nameBn.trim(),
          nameEn: nameEn.trim(),
          category,
          unit,
          unitCost: fromPaisa(unitCost),
          reorderLevel: reorderLevel.trim() === '' ? null : cleanQuantity(reorderLevel),
          isActive,
        });
      }}
    >
      <Input
        label={common('nameBn')}
        required
        value={nameBn}
        error={show(errors.nameBn)}
        onChange={(event) => {
          setNameBn(event.target.value);
        }}
      />
      <Input
        label={common('nameEn')}
        required
        value={nameEn}
        error={show(errors.nameEn)}
        onChange={(event) => {
          setNameEn(event.target.value);
        }}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={t('category')}
          value={category}
          options={PURCHASE_CATEGORIES.map((code) => ({
            value: code,
            label: labels(`purchaseCategory.${code}`),
          }))}
          onChange={(event) => {
            setCategory(oneOf(PURCHASE_CATEGORIES, event.target.value) ?? 'GROCERY');
          }}
        />
        <Select
          label={t('unit')}
          value={unit}
          options={STOCK_UNITS.map((code) => ({ value: code, label: labels(`unit.${code}`) }))}
          onChange={(event) => {
            setUnit(oneOf(STOCK_UNITS, event.target.value) ?? 'KG');
          }}
        />
      </div>
      <MoneyInput
        label={t('unitCost')}
        hint={t('unitCostHint')}
        required
        value={unitCost}
        error={show(errors.unitCost)}
        onChange={setUnitCost}
      />
      <Input
        label={t('reorderLevel')}
        hint={t('reorderHint')}
        inputMode="decimal"
        value={reorderLevel}
        error={show(errors.reorderLevel)}
        onChange={(event) => {
          setReorderLevel(event.target.value);
        }}
      />
      <ToggleField label={t('active')} checked={isActive} onChange={setIsActive} />
    </FormSheet>
  );
}

export function InventoryItemsScreen() {
  const t = useTranslations('adminInventory.items');
  const labels = useTranslations('adminAccounts');
  const common = useTranslations('adminCommon');
  const { money, quantity, locale } = useAmounts();
  const items = useInventoryItems(true);
  const [category, setCategory] = useState('');
  const [editing, setEditing] = useState<InventoryItem | 'new' | null>(null);
  const [deleting, setDeleting] = useState<InventoryItem | null>(null);
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/inventory/items/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('inventory-items'), adminKeys.resource('stock')],
    onSuccess: () => {
      setDeleting(null);
    },
  });
  const rows = useMemo(
    () => (items.data ?? []).filter((item) => !category || item.category === category),
    [items.data, category],
  );
  const nameOf = (item: InventoryItem) =>
    locale === 'en' && item.nameEn ? item.nameEn : item.nameBn;
  const columns = useMemo<DataTableColumn<InventoryItem>[]>(
    () => [
      {
        id: 'name',
        header: t('name'),
        cell: (item) => (
          <span className="font-semibold">
            {locale === 'en' && item.nameEn ? item.nameEn : item.nameBn}
          </span>
        ),
        csv: (item) => item.nameBn,
      },
      {
        id: 'category',
        header: t('category'),
        cell: (item) => labels(`purchaseCategory.${item.category}`),
        csv: (item) => item.category,
      },
      {
        id: 'unit',
        header: t('unit'),
        cell: (item) => labels(`unit.${item.unit}`),
        csv: (item) => item.unit,
      },
      {
        id: 'unitCost',
        header: t('unitCost'),
        align: 'end',
        cell: (item) => money(item.unitCost),
        csv: (item) => item.unitCost,
      },
      {
        id: 'reorderLevel',
        header: t('reorderLevel'),
        align: 'end',
        hideOnMobile: true,
        cell: (item) => (item.reorderLevel ? quantity(item.reorderLevel) : '—'),
        csv: (item) => item.reorderLevel,
      },
      {
        id: 'status',
        header: t('status'),
        hideOnMobile: true,
        cell: (item) => (
          <StatusPill tone={item.isActive ? 'success' : 'neutral'}>
            {item.isActive ? common('active') : common('inactive')}
          </StatusPill>
        ),
      },
      {
        id: 'actions',
        header: common('actions'),
        align: 'end',
        cell: (item) => {
          const name = locale === 'en' && item.nameEn ? item.nameEn : item.nameBn;
          return (
            <Can permission="inventory:write">
              <div className="flex justify-end">
                <IconButton
                  label={t('editNamed', { name })}
                  icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
                  onClick={() => {
                    setEditing(item);
                  }}
                />
                <IconButton
                  label={t('deleteNamed', { name })}
                  icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
                  onClick={() => {
                    setDeleting(item);
                  }}
                  className="hover:text-danger"
                />
              </div>
            </Can>
          );
        },
      },
    ],
    [t, labels, common, money, quantity, locale],
  );
  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('intro')}
        actions={
          <PermissionButton
            permission="inventory:write"
            onClick={() => {
              setEditing('new');
            }}
          >
            <PlusIcon aria-hidden className="size-5" />
            {t('new')}
          </PermissionButton>
        }
      />
      {items.isError ? (
        <QueryState query={items}>{() => null}</QueryState>
      ) : (
        <DataTable
          caption={t('title')}
          columns={columns}
          rows={rows}
          getRowId={(item) => item.id}
          isLoading={items.isPending}
          toolbar={
            <FilterSelect
              label={t('category')}
              value={category}
              allLabel={labels('all')}
              options={PURCHASE_CATEGORIES.map((code) => ({
                value: code,
                label: labels(`purchaseCategory.${code}`),
              }))}
              onChange={setCategory}
            />
          }
          csvFilename="inventory-items.csv"
          empty={<AdminEmptyState title={t('empty')} />}
        />
      )}
      {editing ? (
        <ItemSheet
          item={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteTitle')}
        body={t('deleteBody', { name: deleting ? nameOf(deleting) : '' })}
        confirmLabel={common('delete')}
        tone="danger"
        busy={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id);
        }}
        onClose={() => {
          setDeleting(null);
        }}
      />
    </>
  );
}
