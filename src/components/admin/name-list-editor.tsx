'use client';

import { PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';

export interface NameRow {
  nameBn: string;
  nameEn: string;
  /** Shown only when the editor is asked for a quantity column (dala contents). */
  quantityText?: string;
}

interface NameListEditorProps {
  legend: string;
  rows: readonly NameRow[];
  onChange: (rows: NameRow[]) => void;
  withQuantity?: boolean;
  /** Error per row index, already translated. */
  errors?: Readonly<Record<number, string | undefined>>;
  addLabel: string;
}

/** An ordered list of bilingual names: menu items, or a dala's contents with their quantity. */
export function NameListEditor({
  legend,
  rows,
  onChange,
  withQuantity = false,
  errors = {},
  addLabel,
}: NameListEditorProps) {
  const t = useTranslations('adminCommon');
  const update = (index: number, change: Partial<NameRow>) => {
    onChange(rows.map((row, at) => (at === index ? { ...row, ...change } : row)));
  };
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-sm font-semibold text-ink">{legend}</legend>
      {rows.map((row, index) => (
        <div
          key={index}
          className="grid items-end gap-2 rounded-sm border border-line p-3 sm:grid-cols-[1fr_1fr_auto] sm:border-0 sm:p-0"
        >
          <Input
            label={`${t('nameBn')} ${String(index + 1)}`}
            value={row.nameBn}
            error={errors[index]}
            onChange={(event) => {
              update(index, { nameBn: event.target.value });
            }}
          />
          <Input
            label={`${t('nameEn')} ${String(index + 1)}`}
            value={row.nameEn}
            onChange={(event) => {
              update(index, { nameEn: event.target.value });
            }}
          />
          <div className="flex items-end gap-2">
            {withQuantity ? (
              <Input
                label={t('quantity')}
                value={row.quantityText ?? ''}
                className="w-28"
                onChange={(event) => {
                  update(index, { quantityText: event.target.value });
                }}
              />
            ) : null}
            <IconButton
              label={t('removeRow', { index: index + 1 })}
              icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                onChange(rows.filter((_, at) => at !== index));
              }}
              className="hover:text-danger"
            />
          </div>
        </div>
      ))}
      <Button
        variant="secondary"
        className="self-start"
        onClick={() => {
          onChange([
            ...rows,
            { nameBn: '', nameEn: '', ...(withQuantity ? { quantityText: '' } : {}) },
          ]);
        }}
      >
        <PlusIcon aria-hidden className="size-5" />
        {addLabel}
      </Button>
    </fieldset>
  );
}
