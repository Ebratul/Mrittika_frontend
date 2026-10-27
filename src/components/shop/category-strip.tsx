import type { Icon } from '@phosphor-icons/react';
import {
  BirdIcon,
  BowlFoodIcon,
  BowlSteamIcon,
  CakeIcon,
  CarrotIcon,
  CoffeeIcon,
  CookingPotIcon,
  CowIcon,
  FishIcon,
  ForkKnifeIcon,
  SquaresFourIcon,
  UsersIcon,
} from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';

import type { Locale } from '@/i18n/routing';
import type { Category } from '@/lib/api/public';
import { Routes } from '@/lib/routes';

import { type CarouselItem, CategoryCarousel } from './category-carousel';
import { categoryHref } from './category-href';

// The seeded categories; one the owner adds later gets the generic bowl until it has an uploaded icon.
const ICONS: Record<string, Icon> = {
  'chicken-items': BirdIcon,
  'beef-items': CowIcon,
  'mutton-items': CookingPotIcon,
  'fish-items': FishIcon,
  'rice-biryani-polao': BowlSteamIcon,
  'bhorta-bhaji': CarrotIcon,
  desserts: CakeIcon,
  drinks: CoffeeIcon,
  dala: ForkKnifeIcon,
  'program-menu': UsersIcon,
  'set-menu': BowlFoodIcon,
};

// Cycled so neighbouring badges differ, the way dishes differ on a thali.
const TINTS = [
  'bg-clay-50 text-clay-600',
  'bg-turmeric-50 text-turmeric-700',
  'bg-leaf-50 text-leaf-600',
] as const;

/** Every category one tap away as a gliding row of round badges; the current one is filled. */
export async function CategoryStrip({
  locale,
  categories,
  current,
}: {
  locale: Locale;
  categories: readonly Category[];
  current: string | null;
}) {
  const t = await getTranslations({ locale, namespace: 'shop' });
  const icon = 'size-9 sm:size-10';
  const items: CarouselItem[] = [
    {
      key: 'all',
      href: Routes.shop,
      label: t('allCategories'),
      active: current === null,
      visual: <SquaresFourIcon aria-hidden weight="duotone" className={icon} />,
      tint: TINTS[0],
    },
    ...categories.map((category, index) => {
      const CategoryIcon = ICONS[category.slug] ?? BowlFoodIcon;
      return {
        key: category.id,
        href: categoryHref(category.slug),
        label: category.name,
        active: category.slug === current,
        visual: category.imageUrl ? (
          <Image src={category.imageUrl} alt="" fill sizes="96px" className="object-cover" />
        ) : (
          <CategoryIcon aria-hidden weight="duotone" className={icon} />
        ),
        tint: TINTS[(index + 1) % TINTS.length] ?? TINTS[0],
      };
    }),
  ];
  return <CategoryCarousel label={t('categoryStrip')} items={items} />;
}
