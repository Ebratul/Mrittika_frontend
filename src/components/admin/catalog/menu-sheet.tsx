'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';

import { FormSheet } from '@/components/admin/form-sheet';
import { MoneyInput } from '@/components/admin/money-input';
import { NameListEditor, type NameRow } from '@/components/admin/name-list-editor';
import { ToggleField } from '@/components/admin/toggle-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  blankToNull,
  isClean,
  optionalText,
  requiredAmount,
  requiredText,
  wholeNumber,
} from '@/lib/admin/form-checks';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { toPaisa } from '@/lib/format';

export interface MenuDraft {
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  descriptionEn: string;
  price: number | null;
  minimum: string;
  isActive: boolean;
  items: NameRow[];
}

export interface MenuSource {
  nameBn: string;
  nameEn: string | null;
  descriptionBn: string | null;
  descriptionEn: string | null;
  isActive: boolean;
  items: readonly { nameBn: string; nameEn: string | null }[];
}

export function menuDraft(
  menu: MenuSource | null,
  price: string | null,
  minimum: number | null,
): MenuDraft {
  return {
    nameBn: menu?.nameBn ?? '',
    nameEn: menu?.nameEn ?? '',
    descriptionBn: menu?.descriptionBn ?? '',
    descriptionEn: menu?.descriptionEn ?? '',
    price: price === null ? null : toPaisa(price),
    minimum: minimum === null ? '' : String(minimum),
    isActive: menu?.isActive ?? true,
    items: (menu?.items ?? []).map((item) => ({ nameBn: item.nameBn, nameEn: item.nameEn ?? '' })),
  };
}

export function menuItemsBody(items: readonly NameRow[]) {
  return items
    .filter((item) => item.nameBn.trim() !== '')
    .map((item) => ({ nameBn: item.nameBn.trim(), nameEn: blankToNull(item.nameEn) }));
}

interface MenuSheetProps {
  title: string;
  initial: MenuDraft;
  priceLabel: string;
  minimumLabel: string;
  busy: boolean;
  onClose: () => void;
  onSave: (draft: MenuDraft) => void;
  /** Fields only one kind of menu has (tier, image address), shown first. */
  extra?: ReactNode;
}

/** The shared form for program menus and set menus: names, a per-person price, a minimum and the item list. */
export function MenuSheet({
  title,
  initial,
  priceLabel,
  minimumLabel,
  busy,
  onClose,
  onSave,
  extra,
}: MenuSheetProps) {
  const t = useTranslations('adminCatalog.menus');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const [draft, setDraft] = useState(initial);
  const [shown, setShown] = useState(false);
  const set = (change: Partial<MenuDraft>) => {
    setDraft((current) => ({ ...current, ...change }));
  };
  const errors = {
    nameBn: requiredText(draft.nameBn, 120),
    nameEn: optionalText(draft.nameEn, 120),
    price: requiredAmount(draft.price),
    minimum: wholeNumber(draft.minimum, 1, 10000),
    descriptionBn: optionalText(draft.descriptionBn, 2000),
    descriptionEn: optionalText(draft.descriptionEn, 2000),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);

  return (
    <FormSheet
      open
      onClose={onClose}
      title={title}
      submitLabel={common('save')}
      busy={busy}
      onSubmit={() => {
        setShown(true);
        if (isClean(errors)) onSave(draft);
      }}
    >
      {extra}
      <Input
        label={common('nameBn')}
        required
        value={draft.nameBn}
        error={show(errors.nameBn)}
        onChange={(event) => {
          set({ nameBn: event.target.value });
        }}
      />
      <Input
        label={common('nameEn')}
        value={draft.nameEn}
        error={show(errors.nameEn)}
        onChange={(event) => {
          set({ nameEn: event.target.value });
        }}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <MoneyInput
          label={priceLabel}
          required
          value={draft.price}
          error={show(errors.price)}
          onChange={(price) => {
            set({ price });
          }}
        />
        <Input
          label={minimumLabel}
          inputMode="numeric"
          required
          value={draft.minimum}
          error={show(errors.minimum)}
          onChange={(event) => {
            set({ minimum: event.target.value });
          }}
        />
      </div>
      <Textarea
        label={common('descriptionBn')}
        value={draft.descriptionBn}
        error={show(errors.descriptionBn)}
        onChange={(event) => {
          set({ descriptionBn: event.target.value });
        }}
      />
      <Textarea
        label={common('descriptionEn')}
        value={draft.descriptionEn}
        error={show(errors.descriptionEn)}
        onChange={(event) => {
          set({ descriptionEn: event.target.value });
        }}
      />
      <ToggleField
        label={common('visibleOnSite')}
        checked={draft.isActive}
        onChange={(isActive) => {
          set({ isActive });
        }}
      />
      <NameListEditor
        legend={t('items')}
        rows={draft.items}
        addLabel={t('addItem')}
        onChange={(items) => {
          set({ items });
        }}
      />
    </FormSheet>
  );
}
