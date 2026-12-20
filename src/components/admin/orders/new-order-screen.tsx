'use client';

import { MinusIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { type KeyboardEvent, useId, useMemo, useRef, useState } from 'react';

import { ForbiddenState } from '@/components/admin/forbidden-state';
import { MoneyInput } from '@/components/admin/money-input';
import { PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useRouter } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { AdminProduct } from '@/lib/admin/api-types';
import { explainRefusal } from '@/lib/admin/orders/domain-errors';
import { dhakaLocalToIso, isoToDhakaLocal } from '@/lib/admin/orders/schedule';
import {
  MANUAL_SOURCES,
  type ManualSource,
  type OrderCreate,
  PAYMENT_INTENTS,
  type PaymentIntent,
} from '@/lib/admin/orders/types';
import { useRefusalMessage } from '@/lib/admin/orders/use-order-actions';
import { useZones } from '@/lib/admin/orders/use-zones';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useDebounced } from '@/lib/admin/use-debounced';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatTaka, fromPaisa, toPaisa } from '@/lib/format';
import { normalizeBdPhone } from '@/lib/phone';

import { orderHref } from './order-links';

interface Line {
  key: string;
  product: AdminProduct;
  variantId: string;
  quantity: number;
}

function productName(product: AdminProduct, locale: Locale): string {
  return locale === 'en' && product.nameEn ? product.nameEn : product.nameBn;
}

function unitPaisa(line: Line): number | null {
  if (line.product.kind === 'DALA') {
    const variant = line.product.variants.find((option) => option.id === line.variantId);
    return variant ? toPaisa(variant.price) : null;
  }
  return line.product.basePrice === null ? null : toPaisa(line.product.basePrice);
}

function defaultSchedule(): string {
  const at = new Date(Date.now() + 3 * 3_600_000);
  at.setMinutes(0, 0, 0);
  return isoToDhakaLocal(at);
}

interface CustomerFill {
  name: string | null;
  address?: { line: string; landmark: string | null; zoneId: string };
}

function CustomerLookup({
  phone,
  onUse,
}: {
  phone: string | null;
  onUse: (fill: CustomerFill) => void;
}) {
  const t = useTranslations('adminOrders.entry');
  const { can } = useStaffSession();
  const enabled = phone !== null && can('customers:read');
  const match = useQuery({
    queryKey: adminKeys.list('customers', { q: phone, lookup: true }),
    queryFn: async () => {
      const page = unwrap(
        await adminApi.GET('/api/v1/admin/customers', {
          params: { query: { q: phone ?? '', page: 1, pageSize: 9 } },
        }),
      );
      const found = page.data.find((customer) => customer.phone === phone);
      if (!found) return null;
      return unwrap(
        await adminApi.GET('/api/v1/admin/customers/{id}', {
          params: { path: { id: found.id } },
        }),
      );
    },
    enabled,
  });
  if (!enabled || !match.data) {
    return enabled && match.data === null ? (
      <p className="text-sm text-ink-muted">{t('newCustomer')}</p>
    ) : null;
  }
  const customer = match.data;
  return (
    <div className="flex flex-col gap-2 rounded-sm border border-line bg-rice-50 p-3 text-sm">
      <p>
        {t('knownCustomer', { name: customer.name ?? '—', count: customer.orderCount })}
        {customer.isBlocked ? <strong className="ml-2 text-danger">{t('blocked')}</strong> : null}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            onUse({ name: customer.name });
          }}
        >
          {t('useName')}
        </Button>
        {customer.addresses.map((address) => (
          <Button
            key={address.id}
            variant="secondary"
            onClick={() => {
              onUse({
                name: customer.name,
                address: {
                  line: address.addressLine,
                  landmark: address.landmark,
                  zoneId: address.zone.id,
                },
              });
            }}
          >
            {address.label ?? address.addressLine}
          </Button>
        ))}
      </div>
    </div>
  );
}

/** Phone and WhatsApp orders typed in while the customer is on the line. The server prices every line. */
export function NewOrderScreen() {
  const t = useTranslations('adminOrders.entry');
  const orders = useTranslations('adminOrders');
  const form = useTranslations('adminCommon.form');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { can } = useStaffSession();
  const refusal = useRefusalMessage();
  const zones = useZones();
  const searchId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<ManualSource>('PHONE');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [line, setLine] = useState('');
  const [landmark, setLandmark] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [schedule, setSchedule] = useState(defaultSchedule);
  const [charge, setCharge] = useState<number | null>(null);
  const [intent, setIntent] = useState<PaymentIntent>('COD');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [search, setSearch] = useState('');
  const [shown, setShown] = useState(false);
  const q = useDebounced(search.trim(), 200);
  const canonicalPhone = normalizeBdPhone(phone);

  const results = useQuery({
    queryKey: adminKeys.list('products', { q, isActive: 'true', page: 1, pageSize: 9 }),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/products', {
          params: { query: { q, isActive: 'true', page: 1, pageSize: 9 } },
        }),
      ),
    enabled: q.length > 0,
  });

  const zone = zones.data?.find((option) => option.id === zoneId);
  const estimate = useMemo(
    () =>
      lines.reduce((sum, item) => {
        const unit = unitPaisa(item);
        return unit === null ? sum : sum + unit * item.quantity;
      }, 0),
    [lines],
  );

  const errors = {
    phone: canonicalPhone ? undefined : 'invalidPhone',
    name: name.trim() ? undefined : 'required',
    line: line.trim() ? undefined : 'required',
    zone: zoneId ? undefined : 'required',
    schedule: dhakaLocalToIso(schedule) ? undefined : 'required',
    charge: charge !== null && (Number.isNaN(charge) || charge < 0) ? 'invalidAmount' : undefined,
    lines: lines.length === 0 ? 'noLines' : undefined,
    variants: lines.some((item) => item.product.kind === 'DALA' && !item.variantId)
      ? 'pickVariant'
      : undefined,
  };
  const show = (key: string | undefined) => {
    if (!shown || !key) return undefined;
    return key === 'noLines' || key === 'pickVariant' ? t(key) : form(key);
  };

  const create = useAdminMutation({
    mutationFn: (body: OrderCreate) =>
      explainRefusal(
        async () => unwrap(await adminApi.POST('/api/v1/admin/orders', { body })),
        refusal,
      ),
    successMessage: (created) => t('created', { orderNo: created.orderNo }),
    invalidate: [adminKeys.resource('orders')],
    onSuccess: (created) => {
      router.push(orderHref(created.id));
    },
  });

  const addProduct = (product: AdminProduct) => {
    const firstVariant = product.variants.find((variant) => variant.isActive);
    setLines((current) => [
      ...current,
      {
        key: `${product.id}-${String(Date.now())}`,
        product,
        variantId: product.kind === 'DALA' ? (firstVariant?.id ?? '') : '',
        quantity: 1,
      },
    ]);
    setSearch('');
    searchRef.current?.focus();
  };
  const updateLine = (key: string, change: Partial<Line>) => {
    setLines((current) =>
      current.map((item) => (item.key === key ? { ...item, ...change } : item)),
    );
  };

  const submit = () => {
    setShown(true);
    const scheduledAt = dhakaLocalToIso(schedule);
    if (Object.values(errors).some(Boolean) || !canonicalPhone || !scheduledAt) return;
    create.mutate({
      source,
      contact: { name: name.trim(), phone: canonicalPhone },
      address: { line: line.trim(), landmark: landmark.trim() || null },
      zoneId,
      scheduledAt,
      paymentIntent: intent,
      notes: notes.trim() || null,
      ...(charge !== null ? { deliveryCharge: fromPaisa(charge) } : {}),
      items: lines.map((item) =>
        item.product.kind === 'DALA'
          ? { productId: item.product.id, variantId: item.variantId, quantity: item.quantity }
          : { productId: item.product.id, quantity: item.quantity },
      ),
    });
  };

  const onSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const first = results.data?.data[0];
    if (first && q === search.trim()) addProduct(first);
  };

  if (!can('orders:write')) return <ForbiddenState />;

  return (
    <>
      <PageHeader title={t('title')} description={t('intro')} />
      <form
        noValidate
        className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        onKeyDown={(event) => {
          if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault();
            submit();
          }
        }}
      >
        <section className="flex flex-col gap-3 rounded-md border border-line bg-surface p-4">
          <h2 className="text-lg font-semibold">{t('customerStep')}</h2>
          <SegmentedControl
            legend={t('source')}
            name="source"
            options={MANUAL_SOURCES.map((value) => ({ value, label: orders(`source.${value}`) }))}
            value={source}
            onChange={setSource}
          />
          <Input
            label={t('phone')}
            inputMode="tel"
            autoComplete="off"
            autoFocus
            value={phone}
            error={show(errors.phone)}
            onChange={(event) => {
              setPhone(event.target.value);
            }}
          />
          <CustomerLookup
            phone={canonicalPhone}
            onUse={(fill) => {
              if (fill.name) setName(fill.name);
              if (fill.address) {
                setLine(fill.address.line);
                setLandmark(fill.address.landmark ?? '');
                setZoneId(fill.address.zoneId);
              }
            }}
          />
          <Input
            label={t('name')}
            value={name}
            maxLength={100}
            error={show(errors.name)}
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
          <Input
            label={t('addressLine')}
            value={line}
            maxLength={300}
            error={show(errors.line)}
            onChange={(event) => {
              setLine(event.target.value);
            }}
          />
          <Input
            label={t('landmark')}
            value={landmark}
            maxLength={200}
            onChange={(event) => {
              setLandmark(event.target.value);
            }}
          />
          <Select
            label={t('zone')}
            placeholder={t('zonePlaceholder')}
            options={(zones.data ?? []).map((option) => ({ value: option.id, label: option.name }))}
            value={zoneId}
            error={show(errors.zone)}
            onChange={(event) => {
              setZoneId(event.target.value);
            }}
          />
          <Input
            label={t('schedule')}
            type="datetime-local"
            value={schedule}
            error={show(errors.schedule)}
            onChange={(event) => {
              setSchedule(event.target.value);
            }}
          />
          <MoneyInput
            label={t('deliveryCharge')}
            hint={
              zone?.suggestedCharge
                ? t('suggested', { amount: formatTaka(toPaisa(zone.suggestedCharge), locale) })
                : t('chargeLater')
            }
            value={charge}
            onChange={setCharge}
            error={show(errors.charge)}
          />
          <Select
            label={t('intent')}
            options={PAYMENT_INTENTS.map((value) => ({ value, label: orders(`intent.${value}`) }))}
            value={intent}
            onChange={(event) => {
              setIntent(event.target.value as PaymentIntent);
            }}
          />
          <Textarea
            label={t('notes')}
            value={notes}
            maxLength={1000}
            onChange={(event) => {
              setNotes(event.target.value);
            }}
          />
        </section>

        <section className="flex flex-col gap-3 rounded-md border border-line bg-surface p-4">
          <h2 className="text-lg font-semibold">{t('itemsStep')}</h2>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={searchId} className="text-sm font-semibold">
              {t('search')}
            </label>
            <input
              id={searchId}
              ref={searchRef}
              type="search"
              autoComplete="off"
              value={search}
              placeholder={t('searchHint')}
              onKeyDown={onSearchKey}
              onChange={(event) => {
                setSearch(event.target.value);
              }}
              className="min-h-11 w-full rounded-sm border border-line-strong bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus-visible:border-primary"
            />
          </div>
          {q && results.data ? (
            results.data.data.length === 0 ? (
              <p className="text-sm text-ink-muted">{t('noResults')}</p>
            ) : (
              <ul
                aria-label={t('results')}
                className="flex flex-col divide-y divide-line rounded-sm border border-line"
              >
                {results.data.data.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => {
                        addProduct(product);
                      }}
                      className="flex min-h-11 w-full items-center justify-between gap-3 px-3 text-left hover:bg-tint"
                    >
                      <span>{productName(product, locale)}</span>
                      <span className="text-sm text-ink-muted tabular">
                        {(product.priceFrom ?? product.basePrice)
                          ? formatTaka(
                              toPaisa(product.priceFrom ?? product.basePrice ?? '0'),
                              locale,
                            )
                          : ''}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )
          ) : null}

          {lines.length > 0 ? (
            <ul aria-label={t('lines')} className="flex flex-col gap-2">
              {lines.map((item, index) => {
                const unit = unitPaisa(item);
                return (
                  <li
                    key={item.key}
                    className="flex flex-wrap items-end gap-2 rounded-sm border border-line p-2"
                  >
                    <div className="min-w-40 flex-1">
                      <p className="font-semibold">{productName(item.product, locale)}</p>
                      {unit !== null ? (
                        <p className="text-sm text-ink-muted tabular">
                          {formatTaka(unit * item.quantity, locale)}
                        </p>
                      ) : null}
                    </div>
                    {item.product.kind === 'DALA' ? (
                      <div className="w-40">
                        <Select
                          label={t('variant')}
                          placeholder={t('variantPlaceholder')}
                          options={item.product.variants
                            .filter((variant) => variant.isActive)
                            .map((variant) => ({
                              value: variant.id,
                              label:
                                locale === 'en' && variant.labelEn
                                  ? variant.labelEn
                                  : variant.labelBn,
                            }))}
                          value={item.variantId}
                          onChange={(event) => {
                            updateLine(item.key, { variantId: event.target.value });
                          }}
                        />
                      </div>
                    ) : null}
                    <div className="flex items-center">
                      <IconButton
                        label={t('less', { index: index + 1 })}
                        icon={<MinusIcon aria-hidden className="size-4" />}
                        disabled={item.quantity <= 1}
                        onClick={() => {
                          updateLine(item.key, { quantity: Math.max(1, item.quantity - 1) });
                        }}
                      />
                      <span className="min-w-8 text-center tabular" aria-live="polite">
                        {item.quantity}
                      </span>
                      <IconButton
                        label={t('more', { index: index + 1 })}
                        icon={<PlusIcon aria-hidden className="size-4" />}
                        disabled={item.quantity >= 99}
                        onClick={() => {
                          updateLine(item.key, { quantity: Math.min(99, item.quantity + 1) });
                        }}
                      />
                    </div>
                    <IconButton
                      label={t('removeLine', { index: index + 1 })}
                      icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
                      onClick={() => {
                        setLines((current) => current.filter((other) => other.key !== item.key));
                      }}
                      className="hover:text-danger"
                    />
                  </li>
                );
              })}
            </ul>
          ) : null}
          {show(errors.lines ?? errors.variants) ? (
            <p className="text-sm font-medium text-danger">
              {show(errors.lines ?? errors.variants)}
            </p>
          ) : null}
          <div className="mt-auto flex flex-col gap-1 border-t border-line pt-3">
            <p className="flex justify-between font-semibold tabular">
              <span>{t('estimate')}</span>
              <span>{formatTaka(estimate, locale)}</span>
            </p>
            <p className="text-sm text-ink-muted">{t('estimateNote')}</p>
          </div>
          <Button type="submit" size="lg" disabled={create.isPending}>
            {create.isPending ? t('placing') : t('place')}
          </Button>
          <p className="text-xs text-ink-muted">{t('shortcut')}</p>
        </section>
      </form>
    </>
  );
}
