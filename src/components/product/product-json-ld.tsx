import type { ProductDetail } from '@/lib/api/catalog';

const AVAILABILITY = {
  IN_STOCK: 'https://schema.org/InStock',
  OUT_OF_STOCK: 'https://schema.org/OutOfStock',
  PREORDER: 'https://schema.org/PreOrder',
} as const;

/** schema.org Product with one Offer per dala size, so search results can show the price range. */
export function productJsonLd(product: ProductDetail, url: string) {
  const availability = AVAILABILITY[product.stockStatus];
  const base = product.basePrice ?? product.priceFrom;
  const offers =
    product.variants.length > 0
      ? product.variants.map((variant) => ({
          '@type': 'Offer',
          name: variant.label,
          price: variant.price,
          priceCurrency: 'BDT',
          availability,
          url,
        }))
      : base === null
        ? []
        : [{ '@type': 'Offer', price: base, priceCurrency: 'BDT', availability, url }];
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    url,
    category: product.category.name,
    ...(product.description ? { description: product.description } : {}),
    ...(product.images.length > 0 ? { image: product.images.map((image) => image.url) } : {}),
    ...(offers.length > 0 ? { offers } : {}),
  };
}

/**
 * The data is built from the API's fields, never from markup, and every "<" is escaped so no value can close the
 * script element; this is the one place the page writes raw script content.
 */
export function ProductJsonLd({ product, url }: { product: ProductDetail; url: string }) {
  const json = JSON.stringify(productJsonLd(product, url)).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
