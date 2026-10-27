import type { paths } from '../../src/lib/api/schema';

type Ok<P extends keyof paths> = paths[P] extends {
  get: { responses: { 200: { content: { 'application/json': infer Body } } } };
}
  ? Body
  : never;

type BusinessProfile = Ok<'/api/v1/business-profile'>;
type Categories = Ok<'/api/v1/categories'>;
type ProductPage = Ok<'/api/v1/products'>;
type Product = ProductPage['data'][number];

// Test data only: the phone is a placeholder and the prices are round numbers, not the owner's.
export const businessProfile: BusinessProfile = {
  nameBn: 'মৃত্তিকা ক্যাটারিং সার্ভিস',
  nameEn: 'Mrittika Catering Service',
  name: 'মৃত্তিকা ক্যাটারিং সার্ভিস',
  taglineBn: null,
  taglineEn: null,
  tagline: null,
  ownerName: null,
  photoUrl: null,
  addressBn: 'চট্টগ্রাম',
  addressEn: 'Chattogram',
  address: 'চট্টগ্রাম',
  phones: ['01700000000'],
  whatsapp: '01700000000',
  email: null,
  mapUrl: null,
  social: { facebook: 'https://facebook.com/example' },
  stats: {},
  updatedAt: '2026-10-27T00:00:00.000Z',
};

function category(slug: string, nameBn: string, nameEn: string, index: number): Categories[number] {
  return {
    id: `0196f000-0000-7000-8000-00000000000${String(index)}`,
    slug,
    type: 'A_LA_CARTE',
    nameBn,
    nameEn,
    name: nameBn,
    iconUrl: null,
    imageUrl: null,
    productCount: 1,
    children: [],
  };
}

export const categories: Categories = [
  category('chicken-items', 'চিকেন আইটেম', 'Chicken Items', 1),
  category('beef-items', 'বিফ আইটেম', 'Beef Items', 2),
];

function product(slug: string, nameBn: string, nameEn: string, index: number): Product {
  const [first] = categories;
  if (!first) throw new Error('fixture categories are empty');
  return {
    id: `0196f000-0000-7000-8000-0000000001${String(index).padStart(2, '0')}`,
    slug,
    kind: 'ITEM',
    nameBn,
    nameEn,
    name: nameBn,
    priceFrom: '1000.00',
    compareAtPrice: null,
    stockStatus: 'IN_STOCK',
    isHot: false,
    isFeatured: false,
    image: null,
    variants: [],
    category: {
      id: first.id,
      slug: first.slug,
      nameBn: first.nameBn,
      nameEn: first.nameEn,
      name: first.name,
    },
  };
}

export const products: Product[] = [
  product('chicken-roast', 'চিকেন রোস্ট', 'Chicken Roast', 1),
  product('chicken-tikka', 'চিকেন টিক্কা', 'Chicken Tikka', 2),
];

export function productPage(data: Product[]): ProductPage {
  return { data, meta: { page: 1, pageSize: 9, total: data.length, totalPages: 1 } };
}
