'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { useAddToCart } from '@/components/cart/use-add-to-cart';
import { Button } from '@/components/ui/button';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import type { Locale } from '@/i18n/routing';
import { formatTaka, toPaisa } from '@/lib/format';

const MAX_PERSONS = 500;

export interface SetMenuForCart {
  id: string;
  slug: string;
  name: string;
  nameBn: string;
  nameEn: string | null;
  pricePerPerson: string;
  minQty: number;
}

/** Persons (never below the menu's minimum) and the running total; business rules §1.3. */
export function SetMenuOrder({
  menu,
  compact = false,
}: {
  menu: SetMenuForCart;
  compact?: boolean;
}) {
  const t = useTranslations('setMenu');
  const locale = useLocale() as Locale;
  const addToCart = useAddToCart();
  const [persons, setPersons] = useState(menu.minQty);
  const unit = toPaisa(menu.pricePerPerson);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">{t('persons')}</span>
          <QuantityStepper
            value={persons}
            onChange={setPersons}
            min={menu.minQty}
            max={MAX_PERSONS}
            label={t('persons')}
          />
        </div>
        <p className="text-right" aria-live="polite">
          <span className="block text-sm text-ink-muted">{t('totalLabel')}</span>
          <span className="text-2xl font-semibold text-primary tabular">
            {formatTaka(unit * persons, locale)}
          </span>
        </p>
      </div>
      <Button
        size={compact ? 'md' : 'lg'}
        onClick={() => {
          addToCart(
            {
              kind: 'setMenu',
              setMenuId: menu.id,
              slug: menu.slug,
              nameBn: menu.nameBn,
              nameEn: menu.nameEn,
              unitPricePaisa: unit,
              qty: persons,
              minQty: menu.minQty,
            },
            t('cartName', { name: menu.name, count: persons }),
          );
        }}
      >
        {t('add')}
      </Button>
    </div>
  );
}
