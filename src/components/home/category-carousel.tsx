import { ArrowRightIcon } from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { Carousel } from '@/components/ui/carousel';
import { PlaceholderImage } from '@/components/ui/placeholder-image';
import { Link } from '@/i18n/navigation';
import type { Category } from '@/lib/api/public';
import { Routes } from '@/lib/routes';

import { SectionHeading } from './section-heading';

/** The à la carte categories, food by food; dala, program and set menus have their own sections. */
export function CategoryCarousel({ categories }: { categories: readonly Category[] }) {
  const t = useTranslations('home.categories');
  const dishes = categories.filter((category) => category.type === 'A_LA_CARTE');
  if (dishes.length === 0) return null;
  return (
    <section
      aria-labelledby="categories-title"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20"
    >
      <SectionHeading
        id="categories-title"
        title={t('title')}
        body={t('body')}
        action={{ href: Routes.shop, label: t('shop') }}
      />
      <div className="mt-8">
        <Carousel label={t('title')}>
          {dishes.map((category) => (
            <Link
              key={category.id}
              href={Routes.category(category.slug)}
              className="group flex h-full flex-col overflow-hidden rounded-md border border-line bg-surface transition-colors duration-200 ease-calm hover:border-primary"
            >
              <div className="overflow-hidden">
                {category.imageUrl ? (
                  <Image
                    src={category.imageUrl}
                    width={800}
                    height={600}
                    alt=""
                    sizes="(min-width: 640px) 30vw, 78vw"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-300 ease-calm group-hover:scale-105"
                  />
                ) : (
                  <PlaceholderImage className="rounded-none" />
                )}
              </div>
              <div className="flex flex-1 items-end justify-between gap-3 p-4">
                <div>
                  <h3 className="text-xl font-semibold text-ink group-hover:text-primary">
                    {category.name}
                  </h3>
                  <p className="text-sm text-ink-muted">
                    {t('count', { count: category.productCount })}
                  </p>
                </div>
                <ArrowRightIcon
                  aria-hidden
                  weight="duotone"
                  className="size-6 shrink-0 text-primary transition-transform duration-200 ease-calm group-hover:translate-x-1 rtl:rotate-180"
                />
              </div>
            </Link>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
