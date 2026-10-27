'use client';

import { ShoppingBagIcon } from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button, buttonClasses } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Drawer } from '@/components/ui/drawer';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { Sheet } from '@/components/ui/sheet';
import { Tabs } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { toBanglaDigits } from '@/lib/format';
import { Routes } from '@/lib/routes';

const PERSONS = ['2', '3', '4', '6', '8', '10'] as const;
type Persons = (typeof PERSONS)[number];

function usePersonOptions() {
  const locale = useLocale() as Locale;
  return PERSONS.map((value) => ({
    value,
    label: locale === 'bn' ? toBanglaDigits(value) : value,
  }));
}

export function FormDemos() {
  const t = useTranslations('styleguide');
  return (
    <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
      <Input label={t('nameLabel')} autoComplete="name" />
      <Input
        label={t('phoneLabel')}
        hint={t('phoneHint')}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
      />
      <Select label={t('areaLabel')} placeholder={t('areaPick')} options={[]} defaultValue="" />
      <Input label={t('phoneLabel')} error={t('phoneHint')} defaultValue="0171" type="tel" />
      <div className="sm:col-span-2">
        <Textarea label={t('noteLabel')} />
      </div>
    </div>
  );
}

export function ChoiceDemos() {
  const product = useTranslations('product');
  const options = usePersonOptions();
  const [persons, setPersons] = useState<Persons>('4');
  const [quantity, setQuantity] = useState(1);
  return (
    <div className="flex max-w-xl flex-col gap-6">
      <div>
        <SegmentedControl
          legend={product('personsLabel')}
          name="persons"
          options={options}
          value={persons}
          onChange={setPersons}
        />
        <p className="mt-2 text-ink-muted">{product('persons', { count: Number(persons) })}</p>
      </div>
      <QuantityStepper value={quantity} onChange={setQuantity} />
    </div>
  );
}

export function OverlayDemos() {
  const t = useTranslations('styleguide');
  const product = useTranslations('product');
  const common = useTranslations('common');
  const options = usePersonOptions();
  const [open, setOpen] = useState<'dialog' | 'drawer' | 'sheet' | null>(null);
  const [persons, setPersons] = useState<Persons>('6');
  const close = () => {
    setOpen(null);
  };
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="secondary"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen('dialog');
        }}
      >
        {t('openDialog')}
      </Button>
      <Button
        variant="secondary"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen('drawer');
        }}
      >
        {t('openDrawer')}
      </Button>
      <Button
        variant="secondary"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen('sheet');
        }}
      >
        {t('openSheet')}
      </Button>

      <Dialog
        open={open === 'dialog'}
        onClose={close}
        title={t('dialogTitle')}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={close}>
              {t('ghost')}
            </Button>
            <Button onClick={close}>{t('primary')}</Button>
          </div>
        }
      >
        <p>{t('dialogBody')}</p>
      </Dialog>

      <Drawer open={open === 'drawer'} onClose={close} title={t('drawerTitle')}>
        <EmptyState
          icon={<ShoppingBagIcon weight="duotone" className="size-7" />}
          title={t('empty')}
          body={t('emptyBody')}
        />
      </Drawer>

      <Sheet
        open={open === 'sheet'}
        onClose={close}
        title={t('sheetTitle')}
        footer={
          <Button className="w-full" onClick={close}>
            {common('close')}
          </Button>
        }
      >
        <SegmentedControl
          legend={product('personsLabel')}
          name="sheet-persons"
          options={options}
          value={persons}
          onChange={setPersons}
        />
      </Sheet>
    </div>
  );
}

export function FeedbackDemos() {
  const t = useTranslations('styleguide');
  const toast = useToast();
  return (
    <div className="flex flex-col gap-5">
      <div>
        <Button
          variant="secondary"
          onClick={() => {
            toast(t('toast'));
          }}
        >
          {t('showToast')}
        </Button>
      </div>
      <EmptyState
        icon={<ShoppingBagIcon weight="duotone" className="size-7" />}
        title={t('empty')}
        body={t('emptyBody')}
        action={
          <Link href={Routes.dala} className={buttonClasses('primary')}>
            {t('emptyAction')}
          </Link>
        }
      />
    </div>
  );
}

export function TabsDemo() {
  const t = useTranslations('styleguide');
  return (
    <Tabs
      label={t('tabs')}
      tabs={[
        { id: 'dala', label: t('tabDala'), content: <p>{t('tabDalaBody')}</p> },
        { id: 'program', label: t('tabProgram'), content: <p>{t('tabProgramBody')}</p> },
        { id: 'set', label: t('tabSet'), content: <p>{t('tabSetBody')}</p> },
      ]}
    />
  );
}
