import { http, HttpResponse } from 'msw';

import { businessProfile, categories, productPage, products } from '../fixtures/api.ts';

/** Public catalogue routes, answered from the fixtures; `origin` is the API origin under test. */
export function publicHandlers(origin: string) {
  return [
    http.get(`${origin}/api/v1/business-profile`, () => HttpResponse.json(businessProfile)),
    http.get(`${origin}/api/v1/categories`, () => HttpResponse.json(categories)),
    http.get(`${origin}/api/v1/products`, ({ request }) => {
      const q = new URL(request.url).searchParams.get('q')?.toLowerCase() ?? '';
      const matches = products.filter((item) =>
        [item.nameBn, item.nameEn ?? ''].some((name) => name.toLowerCase().includes(q)),
      );
      return HttpResponse.json(productPage(matches));
    }),
  ];
}
