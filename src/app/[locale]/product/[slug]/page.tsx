import { ClockIcon } from '@phosphor-icons/react/ssr';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { ProductGallery } from '@/components/product/product-gallery';
import { ProductJsonLd } from '@/components/product/product-json-ld';
import { PurchasePanel } from '@/components/product/purchase-panel';
import { categoryHref } from '@/components/shop/category-href';
import { ProductGrid } from '@/components/shop/product-grid';
import { AlpanaDivider } from '@/components/site/alpana-divider';
import { Badge } from '@/components/ui/badge';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { getPathname } from '@/i18n/navigation';
import { staticLocale } from '@/i18n/static-locale';
import { getProduct } from '@/lib/api/catalog';
import { Routes } from '@/lib/routes';
import { parseFilters } from '@/lib/shop-filters';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const RELATED = 4;

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProduct(staticLocale(locale), slug);
  if (!product) return {};
  const t = await getTranslations({ locale, namespace: 'productPage' });
  const [image] = product.images;
  return {
    title: product.name,
    description: product.description ?? t('metaDescription', { name: product.name }),
    openGraph: image
      ? { images: [{ url: image.url, width: image.width, height: image.height }] }
      : undefined,
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { locale: segment, slug } = await params;
  const locale = staticLocale(segment);
  const product = await getProduct(locale, slug);
  if (!product) notFound();
  const [t, shop, p] = await Promise.all([
    getTranslations({ locale, namespace: 'productPage' }),
    getTranslations({ locale, namespace: 'shop' }),
    getTranslations({ locale, namespace: 'product' }),
  ]);
  const { persons } = parseFilters(await searchParams);
  const images = product.images.length > 0 ? product.images : product.image ? [product.image] : [];
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const url = new URL(getPathname({ href: Routes.product(product.slug), locale }), site).toString();
  const isDala = product.kind === 'DALA';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <ProductJsonLd product={product} url={url} />
      <Breadcrumb
        items={[
          { label: shop('home'), href: Routes.home },
          { label: product.category.name, href: categoryHref(product.category.slug) },
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={images} name={product.name} />

        <div className="flex flex-col gap-6">
          <header className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              {product.isHot ? <Badge tone="hot">{p('hot')}</Badge> : null}
              {product.stockStatus === 'IN_STOCK' ? (
                <Badge tone="success">{p('inStock')}</Badge>
              ) : null}
              {product.stockStatus === 'PREORDER' ? <Badge>{shop('card.preorder')}</Badge> : null}
            </div>
            <h1 className="text-3xl font-semibold sm:text-4xl">{product.name}</h1>
            {product.minLeadHours ? (
              <p className="flex items-center gap-2 text-sm text-ink-muted">
                <ClockIcon aria-hidden weight="duotone" className="size-5 text-primary" />
                {t('leadTime', { hours: product.minLeadHours })}
              </p>
            ) : null}
          </header>

          <PurchasePanel product={product} initialPersons={persons} />

          {product.components.length > 0 ? (
            <section className="rounded-md border border-line bg-surface p-5">
              <h2 className="text-xl font-semibold">
                {isDala ? t('contentsDala') : t('contents')}
              </h2>
              <AlpanaDivider className="mt-2 mb-3 max-w-40 opacity-70" />
              <ul className="flex flex-col divide-y divide-dashed divide-line">
                {product.components.map((component, index) => (
                  <li
                    key={`${component.nameBn}-${String(index)}`}
                    className="flex items-baseline gap-3 py-2"
                  >
                    <span className="flex-1">{component.name}</span>
                    {component.quantityText ? (
                      <span className="text-sm font-semibold text-ink-muted">
                        {component.quantityText}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {product.description ? (
            <section>
              <h2 className="text-xl font-semibold">{t('description')}</h2>
              <p className="mt-2 whitespace-pre-line text-ink-muted">{product.description}</p>
            </section>
          ) : null}
        </div>
      </div>

      {product.related.length > 0 ? (
        <section className="mt-14" aria-labelledby="related-heading">
          <h2 id="related-heading" className="text-2xl font-semibold">
            {t('related')}
          </h2>
          <AlpanaDivider className="mt-2 mb-5 max-w-48 opacity-70" />
          <ProductGrid products={product.related.slice(0, RELATED)} className="xl:grid-cols-4" />
        </section>
      ) : null}
    </div>
  );
}
