import type { paths } from '@/lib/api/schema';

type JsonOf<T> = T extends { content: { 'application/json': infer Body } } ? Body : never;
type Get<P extends keyof paths> = paths[P] extends { get: { responses: { 200: infer R } } }
  ? JsonOf<R>
  : never;
type Body<P extends keyof paths, M extends 'post' | 'put' | 'patch'> =
  paths[P] extends Record<M, { requestBody?: infer R }> ? JsonOf<NonNullable<R>> : never;

export type AdminProduct = Get<'/api/v1/admin/products/{id}'>;
export type AdminProductPage = Get<'/api/v1/admin/products'>;
export type AdminProductImage = AdminProduct['images'][number];
export type ProductCreate = Body<'/api/v1/admin/products', 'post'>;
export type ProductUpdate = Body<'/api/v1/admin/products/{id}', 'patch'>;
export type ProductKind = AdminProduct['kind'];
export type StockStatus = AdminProduct['stockStatus'];
export type BulkPriceRequest = Body<'/api/v1/admin/products/bulk-price/preview', 'post'>;
export type BulkPriceLine =
  paths['/api/v1/admin/products/bulk-price/preview']['post']['responses'][200]['content']['application/json'][number];

export type AdminCategory = Get<'/api/v1/admin/categories'>[number];
export type CategoryWrite = Body<'/api/v1/admin/categories', 'post'>;
export type CategoryType = AdminCategory['type'];

export type AdminProgramMenu = Get<'/api/v1/admin/program-menus'>[number];
export type ProgramMenuWrite = Body<'/api/v1/admin/program-menus', 'post'>;
export type AdminSetMenu = Get<'/api/v1/admin/set-menus'>[number];
export type SetMenuWrite = Body<'/api/v1/admin/set-menus', 'post'>;

export type AdminReviewPage = Get<'/api/v1/admin/reviews'>;
export type AdminReview = AdminReviewPage['data'][number];
export type AdminHeroSlide = Get<'/api/v1/admin/hero-slides'>[number];
export type HeroSlideWrite = Body<'/api/v1/admin/hero-slides', 'post'>;
export type AdminAlbum = Get<'/api/v1/admin/gallery/albums'>[number];
export type AdminAlbumDetail = Get<'/api/v1/admin/gallery/albums/{id}'>;
export type AlbumWrite = Body<'/api/v1/admin/gallery/albums', 'post'>;
export type AdminPage = Get<'/api/v1/admin/pages'>[number];
export type PageWrite = Body<'/api/v1/admin/pages/{slug}', 'put'>;
export type BusinessProfile = Get<'/api/v1/admin/business-profile'>;
export type BusinessProfileWrite = Body<'/api/v1/admin/business-profile', 'put'>;
export type AdminZone = Get<'/api/v1/admin/delivery-zones'>[number];
export type ZoneWrite = Body<'/api/v1/admin/delivery-zones', 'post'>;
export type AdminRider = Get<'/api/v1/admin/riders'>[number];
export type RiderWrite = Body<'/api/v1/admin/riders', 'post'>;
export type ChatbotSettings = Get<'/api/v1/admin/chatbot'>;
export type ChatbotSettingsWrite = Body<'/api/v1/admin/chatbot', 'put'>;
export type ChatbotCheck =
  paths['/api/v1/admin/chatbot/check']['post']['responses'][200]['content']['application/json'];
export type SettingKey =
  paths['/api/v1/admin/site-settings/{key}']['put']['parameters']['path']['key'];
