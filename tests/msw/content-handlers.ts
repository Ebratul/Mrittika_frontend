import { http, HttpResponse } from 'msw';

import type { paths } from '../../src/lib/api/schema';

type Ok<P extends keyof paths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': infer Body } } } };
}
  ? Body
  : never;

// Test data only: names and the placeholder page text, no real prices or numbers.
const reviews: Ok<'/api/v1/reviews'> = {
  data: [
    {
      id: '0196f000-0000-7000-8000-000000000301',
      name: 'রাশেদা',
      rating: 5,
      text: 'খাবার গরম আর সময়মতো পেয়েছি।',
      createdAt: '2026-10-20T10:00:00.000Z',
    },
  ],
  meta: { page: 1, pageSize: 9, total: 1, totalPages: 1 },
  summary: { average: '5.0', count: 1, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 } },
};

const album: Ok<'/api/v1/gallery/albums/{slug}'> = {
  id: '0196f000-0000-7000-8000-000000000401',
  slug: 'wedding',
  titleBn: 'বিয়ের অনুষ্ঠান',
  titleEn: 'Weddings',
  title: 'বিয়ের অনুষ্ঠান',
  descriptionBn: null,
  descriptionEn: null,
  description: null,
  coverImageUrl: null,
  imageCount: 0,
  isActive: true,
  sortOrder: 0,
  images: [],
};

function page(slug: string, titleBn: string, titleEn: string): Ok<'/api/v1/pages/{slug}'> {
  return {
    slug,
    titleBn,
    titleEn,
    title: titleBn,
    bodyBn: 'এই পাতার লেখা শীঘ্রই যোগ হবে।',
    bodyEn: 'The text for this page is coming soon.',
    body: 'এই পাতার লেখা শীঘ্রই যোগ হবে।',
    updatedAt: '2026-10-27T00:00:00.000Z',
  };
}

const pages: Record<string, Ok<'/api/v1/pages/{slug}'>> = {
  about: page('about', 'আমাদের সম্পর্কে', 'About us'),
  policy: page('policy', 'নীতিমালা', 'Policies'),
  terms: page('terms', 'শর্তাবলি', 'Terms and conditions'),
};

const chatReply = {
  reply: 'এখন চিকেন রোস্ট আছে। সব দেখুন /shop পেজে।',
  products: [{ slug: 'chicken-roast', name: 'চিকেন রোস্ট', price: '120.00', imageUrl: null }],
};

const notFound = () =>
  HttpResponse.json(
    { statusCode: 404, code: 'NOT_FOUND', message: 'Not found', details: null },
    { status: 404 },
  );

/** Content routes for the public pages; `origin` is the API origin under test. */
export function contentHandlers(origin: string) {
  const api = `${origin}/api/v1`;
  return [
    http.get(`${api}/hero-slides`, () => HttpResponse.json([])),
    http.get(`${api}/site-settings`, () =>
      HttpResponse.json({ 'order.minLeadHours': 24, 'order.sameDayAllowed': false }),
    ),
    http.get(`${api}/payments/methods`, () =>
      HttpResponse.json({ bkash: { online: true, demo: true } }),
    ),
    http.get(`${api}/chat`, () => HttpResponse.json({ enabled: true })),
    http.post(`${api}/chat`, () => HttpResponse.json(chatReply)),
    http.get(`${api}/delivery-zones`, () => HttpResponse.json([])),
    http.get(`${api}/program-menus`, () => HttpResponse.json([])),
    http.get(`${api}/set-menus`, () => HttpResponse.json([])),
    http.get(`${api}/reviews`, () => HttpResponse.json(reviews)),
    http.get(`${api}/gallery/albums`, () => HttpResponse.json([album])),
    http.get(`${api}/gallery/albums/:slug`, ({ params }) =>
      params.slug === album.slug ? HttpResponse.json(album) : notFound(),
    ),
    http.get(`${api}/pages/:slug`, ({ params }) => {
      const found = typeof params.slug === 'string' ? pages[params.slug] : undefined;
      return found ? HttpResponse.json(found) : notFound();
    }),
  ];
}
