import { http, HttpResponse } from 'msw';

import { businessProfile } from '../fixtures/api.ts';
import { catalogHandlers } from './catalog-handlers.ts';
import { contentHandlers } from './content-handlers.ts';

/** Public catalogue routes, answered from the fixtures; `origin` is the API origin under test. */
export function publicHandlers(origin: string) {
  return [
    ...catalogHandlers(origin),
    ...contentHandlers(origin),
    http.get(`${origin}/api/v1/business-profile`, () => HttpResponse.json(businessProfile)),
  ];
}
