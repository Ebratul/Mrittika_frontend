import type { ReviewSummary } from '@/lib/api/content';
import type { BusinessProfile } from '@/lib/api/public';
import { safeExternalUrl } from '@/lib/contact';

const CONTEXT = 'https://schema.org';

/** Where the kitchen delivers; the business rules fix the service area to Chattogram. */
const AREA_SERVED = { '@type': 'City', name: 'Chattogram' } as const;

export interface JsonLdAggregateRating {
  '@type': 'AggregateRating';
  ratingValue: string;
  reviewCount: number;
  bestRating: 5;
  worstRating: 1;
}

/** Only when there is at least one approved review; an empty rating is invalid structured data. */
export function aggregateRatingJsonLd(summary: ReviewSummary): JsonLdAggregateRating | null {
  if (summary.count < 1 || summary.average === null) return null;
  return {
    '@type': 'AggregateRating',
    ratingValue: summary.average,
    reviewCount: summary.count,
    bestRating: 5,
    worstRating: 1,
  };
}

interface BusinessJsonLdInput {
  profile: BusinessProfile;
  /** Absolute URL of the page the data describes. */
  url: string;
  reviews?: ReviewSummary | null;
}

/**
 * The catering business as a FoodEstablishment, the closest schema.org type to a caterer. Only facts the API
 * returned are included: a missing phone, map or photo stays missing.
 */
export function businessJsonLd({ profile, url, reviews }: BusinessJsonLdInput) {
  const sameAs = Object.values(profile.social).flatMap((link) => {
    const safe = safeExternalUrl(link);
    return safe ? [safe] : [];
  });
  const rating = reviews ? aggregateRatingJsonLd(reviews) : null;
  const alternateName = profile.name === profile.nameEn ? profile.nameBn : profile.nameEn;
  const mapUrl = safeExternalUrl(profile.mapUrl);
  const photoUrl = safeExternalUrl(profile.photoUrl);
  return {
    '@context': CONTEXT,
    '@type': 'FoodEstablishment',
    name: profile.name,
    alternateName,
    url,
    servesCuisine: 'Bangladeshi',
    ...(profile.tagline ? { description: profile.tagline } : {}),
    address: { '@type': 'PostalAddress', streetAddress: profile.address, addressCountry: 'BD' },
    areaServed: AREA_SERVED,
    ...(profile.phones[0] ? { telephone: `+88${profile.phones[0]}` } : {}),
    ...(profile.email ? { email: profile.email } : {}),
    ...(mapUrl ? { hasMap: mapUrl } : {}),
    ...(photoUrl ? { image: photoUrl } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(rating ? { aggregateRating: rating } : {}),
  };
}

export interface Crumb {
  name: string;
  /** Absolute URL. */
  url: string;
}

export function breadcrumbJsonLd(crumbs: readonly Crumb[]) {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

/** JSON for a <script type="application/ld+json">: `<` is escaped so no value can close the script element. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
