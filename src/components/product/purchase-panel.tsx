'use client';

import { InfoIcon } from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';

import { useAddToCart } from '@/components/cart/use-add-to-cart';
import { Button } from '@/components/ui/button';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Textarea } from '@/components/ui/textarea';
import type { Locale } from '@/i18n/routing';
import { track } from '@/lib/analytics';
import type { ProductDetail } from '@/lib/api/catalog';
import { cn } from '@/lib/cn';
import { formatTaka } from '@/lib/format';

import { AnimatedPrice } from './animated-price';
import { displayPaisa, perPersonPaisa, pickVariant } from './variants';

const NOTE_MAX = 300;

/** True once the element has scrolled above the viewport; the sticky bar takes over from it then. */
function useScrolledPast<T extends Element>() {
  const ref = useRef<T>(null);
  const [past, setPast] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPast(entry ? !entry.isIntersecting && entry.boundingClientRect.top < 0 : false);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);
  return [ref, past] as const;
}

/** The dala size picker (২ ৩ ৪ ৬ ৮ ১০ জনের), quantity, kitchen note and add to cart. */
export function PurchasePanel({
  product,
  initialPersons,
}: {
  product: ProductDetail;
  initialPersons: number | null;
}) {
  const t = useTranslations('productPage');
  const p = useTranslations('product');
  const locale = useLocale() as Locale;
  const addToCart = useAddToCart();
  const radioName = useId();
  const [variant, setVariant] = useState(() => pickVariant(product.variants, initialPersons));
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const [buttonRef, past] = useScrolledPast<HTMLDivElement>();
  const price = displayPaisa(variant, product.priceFrom ?? product.basePrice);
  const available = product.stockStatus !== 'OUT_OF_STOCK' && price !== null;

  const viewedPrice = displayPaisa(
    pickVariant(product.variants, initialPersons),
    product.priceFrom ?? product.basePrice,
  );
  useEffect(() => {
    track('view_item', { productId: product.id, slug: product.slug, pricePaisa: viewedPrice });
  }, [product.id, product.slug, viewedPrice]);

  function add() {
    if (price === null) return;
    addToCart(
      {
        kind: 'product',
        productId: product.id,
        variantId: variant?.id ?? null,
        variantLabel: variant?.label ?? null,
        slug: product.slug,
        nameBn: product.nameBn,
        nameEn: product.nameEn,
        unitPricePaisa: price,
        qty,
        note: note.trim() || null,
      },
      variant ? `${product.name} (${variant.label})` : product.name,
    );
  }

  const priceBlock =
    price === null ? (
      <p className="text-ink-muted">{t('priceTba')}</p>
    ) : (
      <AnimatedPrice paisa={price} className="text-3xl font-semibold text-primary" />
    );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        {priceBlock}
        {variant ? (
          <p className="text-ink-muted">
            {t('perPerson', { price: formatTaka(perPersonPaisa(variant), locale) })}
          </p>
        ) : null}
      </div>

      {product.variants.length > 0 ? (
        <SegmentedControl
          legend={p('personsLabel')}
          name={radioName}
          options={product.variants.map((option) => ({
            value: option.id,
            label: p('persons', { count: option.persons }),
          }))}
          value={variant?.id ?? ''}
          onChange={(id) => {
            setVariant(product.variants.find((option) => option.id === id) ?? null);
          }}
          className="[&_label]:basis-[30%] sm:[&_label]:basis-0"
        />
      ) : null}

      {available ? (
        <>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">{t('quantity')}</span>
            <QuantityStepper value={qty} onChange={setQty} label={t('quantity')} />
          </div>
          <Textarea
            label={t('note')}
            hint={t('noteHint')}
            maxLength={NOTE_MAX}
            rows={2}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
            }}
          />
          <div ref={buttonRef} className="flex">
            <Button size="lg" onClick={add} className="w-full sm:w-auto">
              {p('addToCart')}
              {qty > 1 ? ` · ${formatTaka(price * qty, locale)}` : ''}
            </Button>
          </div>
        </>
      ) : (
        <p className="rounded-md bg-red-50 px-4 py-3 font-semibold text-red-700">
          {p('outOfStock')}
        </p>
      )}

      <p className="flex items-start gap-2 text-sm text-ink-muted">
        <InfoIcon aria-hidden weight="duotone" className="mt-0.5 size-5 shrink-0 text-primary" />
        {p('deliveryLater')}
      </p>

      {available ? (
        <div
          className={cn(
            'fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface px-4 py-3 shadow-overlay transition-transform duration-200 ease-calm lg:hidden',
            past ? 'translate-y-0' : 'pointer-events-none translate-y-full',
          )}
          aria-hidden={!past}
        >
          <div className="mx-auto flex max-w-7xl items-center gap-3">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-semibold">
                {product.name}
                {variant ? ` · ${variant.label}` : ''}
              </span>
              <span className="font-semibold text-primary tabular">
                {formatTaka(price * qty, locale)}
              </span>
            </div>
            <Button onClick={add} tabIndex={past ? 0 : -1}>
              {p('addToCart')}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
