import type { paths } from '../../src/lib/api/schema';
import { toBanglaDigits } from '../../src/lib/format/digits.ts';
import { categories, products } from './api.ts';

type Ok<P extends keyof paths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': infer Body } } } };
}
  ? Body
  : never;

type Category = Ok<'/api/v1/categories'>[number];
type Product = Ok<'/api/v1/products'>['data'][number];
type ProductDetail = Ok<'/api/v1/products/{slug}'>;
type ProgramMenu = Ok<'/api/v1/program-menus'>[number];
type SetMenu = Ok<'/api/v1/set-menus'>[number];

// Test data only: round placeholder prices and contents, not the owner's.
export const dalaCategory: Category = {
  id: '0196f000-0000-7000-8000-000000000009',
  slug: 'dala',
  type: 'DALA',
  nameBn: 'ডালা',
  nameEn: 'Dala',
  name: 'ডালা',
  iconUrl: null,
  imageUrl: null,
  productCount: 2,
  children: [],
};

export const catalogCategories: Category[] = [...categories, dalaCategory];

const PERSONS = [2, 3, 4, 6, 8, 10];

function dala(
  slug: string,
  nameBn: string,
  nameEn: string,
  index: number,
  perPerson: number,
): Product {
  return {
    id: `0196f000-0000-7000-8000-0000000002${String(index).padStart(2, '0')}`,
    slug,
    kind: 'DALA',
    nameBn,
    nameEn,
    name: nameBn,
    priceFrom: `${String(perPerson * 2)}.00`,
    compareAtPrice: null,
    stockStatus: 'IN_STOCK',
    isHot: index === 1,
    isFeatured: false,
    image: null,
    variants: PERSONS.map((persons) => ({
      id: `${slug}-v${String(persons)}`,
      persons,
      label: `${toBanglaDigits(persons)} জনের`,
      labelBn: `${toBanglaDigits(persons)} জনের`,
      labelEn: `${String(persons)} persons`,
      price: `${String(perPerson * persons)}.00`,
    })),
    category: {
      id: dalaCategory.id,
      slug: dalaCategory.slug,
      nameBn: dalaCategory.nameBn,
      nameEn: dalaCategory.nameEn,
      name: dalaCategory.name,
    },
  };
}

export const dalas: Product[] = [
  dala('khandani-dala', 'খান্দানি ডালা', 'Khandani Dala', 1, 500),
  dala('beef-shahi-dala', 'বিফ শাহী ডালা', 'Beef Shahi Dala', 2, 600),
];

export const catalogProducts: Product[] = [...products, ...dalas];

export function productDetail(summary: Product): ProductDetail {
  return {
    ...summary,
    basePrice: summary.variants.length > 0 ? null : summary.priceFrom,
    description: null,
    descriptionBn: null,
    descriptionEn: null,
    minLeadHours: null,
    images: [],
    components:
      summary.kind === 'DALA'
        ? [{ name: 'পোলাও', nameBn: 'পোলাও', nameEn: 'Polao', quantityText: null }]
        : [],
    related: catalogProducts.filter(
      (other) => other.id !== summary.id && other.category.id === summary.category.id,
    ),
  };
}

function programMenu(
  tier: ProgramMenu['tier'],
  nameBn: string,
  perHead: number,
  index: number,
): ProgramMenu {
  return {
    id: `0196f000-0000-7000-8000-0000000003${String(index).padStart(2, '0')}`,
    tier,
    nameBn,
    nameEn: null,
    name: nameBn,
    description: null,
    descriptionBn: null,
    descriptionEn: null,
    isActive: true,
    perHeadPrice: `${String(perHead)}.00`,
    minGuests: 50,
    sortOrder: index,
    items: [
      {
        id: `item-${String(index)}`,
        name: 'কাচ্চি বিরিয়ানি',
        nameBn: 'কাচ্চি বিরিয়ানি',
        nameEn: 'Kachchi Biryani',
        sortOrder: 0,
      },
    ],
  };
}

export const programMenus: ProgramMenu[] = [
  programMenu('BASIC', 'বেসিক প্রোগ্রাম ম্যানু', 400, 1),
  programMenu('STANDARD', 'স্ট্যান্ডার্ড প্রোগ্রাম ম্যানু', 600, 2),
  programMenu('PREMIUM', 'প্রিমিয়াম প্রোগ্রাম ম্যানু', 800, 3),
];

export const setMenus: SetMenu[] = [
  {
    id: '0196f000-0000-7000-8000-000000000401',
    slug: 'set-menu-1',
    nameBn: 'সেট ম্যানু ১',
    nameEn: 'Set Menu 1',
    name: 'সেট ম্যানু ১',
    description: null,
    descriptionBn: null,
    descriptionEn: null,
    imageUrl: null,
    isActive: true,
    pricePerPerson: '300.00',
    minQty: 10,
    sortOrder: 0,
    items: [
      {
        id: 'set-item-1',
        name: 'মোরগ পোলাও',
        nameBn: 'মোরগ পোলাও',
        nameEn: 'Morog Polao',
        sortOrder: 0,
      },
    ],
  },
];

export const BOOKING_REF = 'B-TEST01';
