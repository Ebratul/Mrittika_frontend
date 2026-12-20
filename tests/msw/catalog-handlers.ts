import { http, HttpResponse } from 'msw';

import {
  BOOKING_REF,
  catalogCategories,
  catalogProducts,
  productDetail,
  programMenus,
  setMenus,
} from '../fixtures/catalog.ts';

const notFound = () =>
  HttpResponse.json(
    { statusCode: 404, code: 'NOT_FOUND', message: 'Not found', details: null },
    { status: 404 },
  );

/**
 * Catalogue, menus and bookings, filtered the way the API filters them. Listed before the shell's handlers so
 * these answer /categories and /products; the shell's fixtures are part of these lists.
 */
export function catalogHandlers(origin: string) {
  return [
    http.get(`${origin}/api/v1/categories`, () => HttpResponse.json(catalogCategories)),
    http.get(`${origin}/api/v1/products`, ({ request }) => {
      const params = new URL(request.url).searchParams;
      const q = params.get('q')?.toLowerCase() ?? '';
      const category = params.get('category');
      const persons = params.get('persons');
      const kind = params.get('kind');
      const page = Number(params.get('page') ?? '1');
      const pageSize = Number(params.get('pageSize') ?? '12');
      const matches = catalogProducts.filter(
        (item) =>
          [item.nameBn, item.nameEn ?? ''].some((name) => name.toLowerCase().includes(q)) &&
          (!kind || item.kind === kind) &&
          (!category || item.category.slug === category) &&
          (!persons || item.variants.some((variant) => String(variant.persons) === persons)) &&
          (params.get('isHot') !== 'true' || item.isHot) &&
          (params.get('inStock') !== 'true' || item.stockStatus === 'IN_STOCK'),
      );
      return HttpResponse.json({
        data: matches.slice((page - 1) * pageSize, page * pageSize),
        meta: {
          page,
          pageSize,
          total: matches.length,
          totalPages: Math.max(1, Math.ceil(matches.length / pageSize)),
        },
      });
    }),
    http.get(`${origin}/api/v1/products/:slug`, ({ params }) => {
      const summary = catalogProducts.find((item) => item.slug === params.slug);
      return summary ? HttpResponse.json(productDetail(summary)) : notFound();
    }),
    http.get(`${origin}/api/v1/program-menus`, () => HttpResponse.json(programMenus)),
    http.get(`${origin}/api/v1/set-menus`, () => HttpResponse.json(setMenus)),
    http.get(`${origin}/api/v1/set-menus/:slug`, ({ params }) => {
      const menu = setMenus.find((item) => item.slug === params.slug);
      return menu ? HttpResponse.json(menu) : notFound();
    }),
    http.get(`${origin}/api/v1/site-settings`, () =>
      HttpResponse.json({ 'order.minLeadHours': 24, 'order.sameDayAllowed': false }),
    ),
    http.post(`${origin}/api/v1/bookings`, async ({ request }) => {
      const body = (await request.json()) as { guests: number; programMenuId?: string };
      const menu = programMenus.find((item) => item.id === body.programMenuId);
      const estimate = menu ? `${String(Number(menu.perHeadPrice) * body.guests)}.00` : null;
      return HttpResponse.json(
        { ref: BOOKING_REF, status: 'REQUESTED', estimate },
        { status: 202 },
      );
    }),
  ];
}
