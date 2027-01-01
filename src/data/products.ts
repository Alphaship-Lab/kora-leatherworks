export type FinishName = 'Saddle Tan' | 'Charcoal' | 'Espresso';

export type CategoryName =
  | 'Bags'
  | 'Wallets'
  | 'Travel'
  | 'Care & Accessories';

export type StockStatus = 'in_stock' | 'low_stock' | 'sold_out';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP';

export type ArtworkType =
  | 'messenger'
  | 'weekender'
  | 'bifold'
  | 'tote'
  | 'passport'
  | 'card-sleeve'
  | 'dopp-kit'
  | 'briefcase'
  | 'balm'
  | 'brush'
  | 'coin-pouch'
  | 'belt';

export interface ProductReview {
  id: string;
  author: string;
  rating: 4 | 5;
  finish: FinishName;
  date: string;
  title: string;
  body: string;
}

export interface ProductSpecs {
  dimensions: string;
  material: string;
  lining: string;
  weight: string;
}

export interface ProductGalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  imgClass?: string;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryName;
  priceUSD: number;
  finishes: FinishName[];
  baseFinish: FinishName;
  stockStatus: StockStatus;
  stockCount?: number;
  featured: boolean;
  summary: string;
  specs: ProductSpecs;
  artworkType: ArtworkType;
  imageUrl: string;
  imageAlt: string;
  finishImages?: Partial<Record<FinishName, string>>;
  gallery: ProductGalleryItem[];
  reviews: ProductReview[];
}

export const HERO_BANNER_IMAGE =
  '/src/assets/images/kora_studio_hero_lineup_1798816440550.jpg';

export const CRAFT_WORKSHOP_IMAGE =
  '/src/assets/images/craft_workshop_1798518778405.jpg';

export const CATEGORIES: CategoryName[] = [
  'Bags',
  'Wallets',
  'Travel',
  'Care & Accessories',
];

export const ALL_FINISHES: FinishName[] = ['Saddle Tan', 'Charcoal', 'Espresso'];

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { code: CurrencyCode; symbol: string; rate: number; label: string }
> = {
  USD: { code: 'USD', symbol: '$', rate: 1, label: 'USD $' },
  EUR: { code: 'EUR', symbol: '€', rate: 0.92, label: 'EUR €' },
  GBP: { code: 'GBP', symbol: '£', rate: 0.79, label: 'GBP £' },
};

export const FINISH_STYLES: Record<
  FinishName,
  {
    name: FinishName;
    swatchClass: string;
    leatherHex: string;
    leatherDarkHex: string;
    leatherHighlightHex: string;
    stitchHex: string;
    surfaceBgClass: string;
  }
> = {
  'Saddle Tan': {
    name: 'Saddle Tan',
    swatchClass: 'bg-[#9E6238]',
    leatherHex: '#9E6238',
    leatherDarkHex: '#7B4724',
    leatherHighlightHex: '#C28A5B',
    stitchHex: '#E8D9C5',
    surfaceBgClass: 'bg-[#E8DFD1]',
  },
  Charcoal: {
    name: 'Charcoal',
    swatchClass: 'bg-[#3A3734]',
    leatherHex: '#3A3734',
    leatherDarkHex: '#252321',
    leatherHighlightHex: '#59544F',
    stitchHex: '#B6AEA4',
    surfaceBgClass: 'bg-[#DFDAD2]',
  },
  Espresso: {
    name: 'Espresso',
    swatchClass: 'bg-[#4E3426]',
    leatherHex: '#4E3426',
    leatherDarkHex: '#352218',
    leatherHighlightHex: '#74513E',
    stitchHex: '#D5C3AE',
    surfaceBgClass: 'bg-[#E1D6C8]',
  },
};

export const FREE_SHIPPING_THRESHOLD_USD = 200;
export const STANDARD_SHIPPING_USD = 15;
export const EXPRESS_SHIPPING_USD = 28;
export const BALM_ADDON_USD = 18;
export const MONOGRAM_ADDON_USD = 15;
export const PROMO_CODE_VALID = 'KORA10';
export const PROMO_DISCOUNT_RATE = 0.1;

export type ShippingMethodId = 'standard' | 'express' | 'pickup';

export interface ShippingOption {
  id: ShippingMethodId;
  title: string;
  window: string;
  description: string;
}

export const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: 'standard',
    title: 'Standard Shipping',
    window: '3–5 business days',
    description: 'Free over $200 / $15 flat',
  },
  {
    id: 'express',
    title: 'Express Courier',
    window: '1–2 business days',
    description: 'Tracked priority air dispatch',
  },
  {
    id: 'pickup',
    title: 'Showroom Pickup',
    window: 'Ready in 24 hrs',
    description: 'Collect in person, free',
  },
];

export function convertAmount(usdAmount: number, currency: CurrencyCode): number {
  const rate = CURRENCY_CONFIG[currency].rate;
  return Math.round(usdAmount * rate * 100) / 100;
}

export function formatMoney(usdAmount: number, currency: CurrencyCode): string {
  const { symbol } = CURRENCY_CONFIG[currency];
  const converted = convertAmount(usdAmount, currency);
  const isWhole = Math.abs(converted - Math.round(converted)) < 0.005;
  const formatted = isWhole
    ? Math.round(converted).toLocaleString('en-US')
    : converted.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  return `${symbol}${formatted}`;
}

export function getShippingCostUSD(
  subtotalAfterDiscountUSD: number,
  method: ShippingMethodId
): number {
  if (method === 'pickup') return 0;
  if (method === 'express') return EXPRESS_SHIPPING_USD;
  if (subtotalAfterDiscountUSD <= 0) return 0;
  return subtotalAfterDiscountUSD >= FREE_SHIPPING_THRESHOLD_USD
    ? 0
    : STANDARD_SHIPPING_USD;
}

export function getStockLabel(product: Product): string {
  if (product.stockStatus === 'sold_out') return 'Sold out';
  if (product.stockStatus === 'low_stock') {
    return `Low stock (${product.stockCount ?? 2} left)`;
  }
  return 'In stock';
}

/**
 * Strict swatch resolver: ALWAYS returns the exact canonical product photograph
 * so selecting a color swatch can never swap to a different bag design.
 */
export function resolveProductImage(
  product: Product,
  finish: FinishName
): { src: string; isExactColorPhoto: boolean; shownFinish: FinishName } {
  const dedicated = product.finishImages?.[finish];
  if (dedicated) {
    return { src: dedicated, isExactColorPhoto: true, shownFinish: finish };
  }
  return {
    src: product.imageUrl,
    isExactColorPhoto: finish === product.baseFinish,
    shownFinish: product.baseFinish,
  };
}

export const PRODUCTS: Product[] = [
  {
    id: 'field-messenger-15',
    name: 'Field Messenger 15"',
    category: 'Bags',
    priceUSD: 245,
    finishes: ['Saddle Tan', 'Charcoal', 'Espresso'],
    baseFinish: 'Saddle Tan',
    stockStatus: 'in_stock',
    featured: true,
    summary: 'Fits 15" laptop, full-width front pocket, solid brass buckles.',
    specs: {
      dimensions: '38 x 28 x 10 cm',
      material: '2.0 mm full-grain vegetable-tanned cowhide',
      lining: 'Unlined suede interior with padded canvas laptop sleeve',
      weight: '1.35 kg',
    },
    artworkType: 'messenger',
    imageUrl:
      '/assets/aistudio/full-grain_vegetable-tanned_leather_messenger_bag__f72c2a5c.jpeg',
    imageAlt:
      'Field Messenger 15 inch full-grain vegetable-tanned leather bag in Saddle Tan with solid brass buckles',
    gallery: [
      {
        id: 'fm-front',
        src: '/assets/aistudio/full-grain_vegetable-tanned_leather_messenger_bag__f72c2a5c.jpeg',
        alt: 'Field Messenger 15 inch front profile in Saddle Tan on warm stone',
        caption: 'Front profile',
        imgClass: 'object-center scale-100',
      },
      {
        id: 'fm-buckles',
        src: '/assets/aistudio/full-grain_vegetable-tanned_leather_messenger_bag__f72c2a5c.jpeg',
        alt: 'Field Messenger 15 inch close-up on solid brass buckles and twin leather straps',
        caption: 'Buckles & stitch',
        imgClass: 'object-[50%_68%] scale-[1.35]',
      },
      {
        id: 'fm-strap',
        src: '/assets/aistudio/full-grain_vegetable-tanned_leather_messenger_bag__f72c2a5c.jpeg',
        alt: 'Field Messenger 15 inch side clasp, gusset pocket, and shoulder strap detail',
        caption: 'Clasp & strap',
        imgClass: 'object-[22%_46%] scale-[1.32]',
      },
    ],
    reviews: [
      {
        id: 'fm-1',
        author: 'David O.',
        rating: 5,
        finish: 'Saddle Tan',
        date: '14 Oct 2026',
        title: 'Holds a thick laptop and charger without sagging',
        body: 'I commute by train four days a week and carry a 15-inch laptop, notebook, and water bottle. The strap settled nicely after week two and the brass hardware feels built for years.',
      },
      {
        id: 'fm-2',
        author: 'Hannah M.',
        rating: 5,
        finish: 'Charcoal',
        date: '02 Sep 2026',
        title: 'Quiet, structured, and easy to pack',
        body: 'No loud logos or flimsy zippers. The Charcoal finish reads matte in office light and hides small scuffs easily.',
      },
      {
        id: 'fm-3',
        author: 'Tunde A.',
        rating: 4,
        finish: 'Espresso',
        date: '19 Aug 2026',
        title: 'Heavy hide at first, softens well',
        body: 'Out of the box the flap is fairly stiff, which I expected from vegetable-tanned leather. After a month of daily use it closes with one hand.',
      },
    ],
  },
  {
    id: 'everyday-work-tote',
    name: 'Everyday Work Tote',
    category: 'Bags',
    priceUSD: 265,
    finishes: ['Espresso', 'Saddle Tan', 'Charcoal'],
    baseFinish: 'Espresso',
    stockStatus: 'in_stock',
    featured: true,
    summary: 'Standing gusset base, fits 16" laptop, interior zip pocket.',
    specs: {
      dimensions: '36 x 34 x 13 cm',
      material: '1.8 mm full-grain bridle leather',
      lining: 'Natural cotton herringbone with suspended zip pocket',
      weight: '1.05 kg',
    },
    artworkType: 'tote',
    imageUrl: '/assets/aistudio/leather_tote_bag_ba89f0a0.jpeg',
    imageAlt:
      'Everyday Work Tote structured full-grain leather bag in Espresso on warm stone surface',
    gallery: [
      {
        id: 'wt-front',
        src: '/assets/aistudio/leather_tote_bag_ba89f0a0.jpeg',
        alt: 'Everyday Work Tote front view in Espresso leather',
        caption: 'Front profile',
        imgClass: 'object-center scale-100',
      },
      {
        id: 'wt-handles',
        src: '/assets/aistudio/leather_tote_bag_ba89f0a0.jpeg',
        alt: 'Everyday Work Tote close-up of rolled bridle handles and stitched anchor tabs',
        caption: 'Handle drop',
        imgClass: 'object-[50%_24%] scale-[1.35]',
      },
      {
        id: 'wt-base',
        src: '/assets/aistudio/leather_tote_bag_ba89f0a0.jpeg',
        alt: 'Everyday Work Tote close-up of reinforced standing corner gussets and base',
        caption: 'Corner gussets',
        imgClass: 'object-[50%_80%] scale-[1.35]',
      },
    ],
    reviews: [
      {
        id: 'wt-1',
        author: 'Rachel L.',
        rating: 5,
        finish: 'Espresso',
        date: '03 Dec 2026',
        title: 'Stands upright beside my desk',
        body: 'My biggest complaint with leather totes is flopping over. This base has enough structure to stay upright even when half empty.',
      },
      {
        id: 'wt-2',
        author: 'Hannah M.',
        rating: 5,
        finish: 'Saddle Tan',
        date: '18 Oct 2026',
        title: 'Shoulder drop works over a winter coat',
        body: 'The handles sit comfortably over wool coats without digging into my shoulder.',
      },
    ],
  },
  {
    id: 'compact-crossbody-sling',
    name: 'Compact Crossbody Sling',
    category: 'Bags',
    priceUSD: 148,
    finishes: ['Charcoal', 'Saddle Tan', 'Espresso'],
    baseFinish: 'Charcoal',
    stockStatus: 'in_stock',
    featured: false,
    summary: 'Everyday crossbody sized for phone, compact camera, and keys.',
    specs: {
      dimensions: '22 x 16 x 7 cm',
      material: '1.6 mm pebbled full-grain cowhide',
      lining: 'Charcoal cotton twill with front zip organizer',
      weight: '420 g',
    },
    artworkType: 'briefcase',
    imageUrl: '/assets/aistudio/leather_crossbody_sling_bag_cab15755.jpeg',
    imageAlt:
      'Compact Crossbody Sling pebbled full-grain leather bag in Charcoal with gunmetal zipper',
    gallery: [
      {
        id: 'cs-front',
        src: '/assets/aistudio/leather_crossbody_sling_bag_cab15755.jpeg',
        alt: 'Compact Crossbody Sling front studio view in Charcoal',
        caption: 'Front profile',
        imgClass: 'object-center scale-100',
      },
      {
        id: 'cs-zip',
        src: '/assets/aistudio/leather_crossbody_sling_bag_cab15755.jpeg',
        alt: 'Compact Crossbody Sling close-up of pebbled grain and front zip pull',
        caption: 'Zip & grain',
        imgClass: 'object-[44%_40%] scale-[1.35]',
      },
      {
        id: 'cs-strap',
        src: '/assets/aistudio/leather_crossbody_sling_bag_cab15755.jpeg',
        alt: 'Compact Crossbody Sling strap buckle and reinforced base piping',
        caption: 'Strap & buckle',
        imgClass: 'object-[70%_76%] scale-[1.35]',
      },
    ],
    reviews: [
      {
        id: 'cs-1',
        author: 'Martin G.',
        rating: 5,
        finish: 'Charcoal',
        date: '16 Nov 2026',
        title: 'Right size for city errands without bulk',
        body: 'Carries my wallet, sunglasses, keys, and phone comfortably. The strap adjusts smoothly and stays put under a coat.',
      },
      {
        id: 'cs-2',
        author: 'David O.',
        rating: 5,
        finish: 'Espresso',
        date: '04 Oct 2026',
        title: 'Pebbled finish hides daily wear',
        body: 'Solid zippers and zero loose threads after two months of weekend travel.',
      },
    ],
  },
  {
    id: 'slim-bifold-wallet',
    name: 'Slim Bifold Wallet',
    category: 'Wallets',
    priceUSD: 78,
    finishes: ['Saddle Tan', 'Charcoal', 'Espresso'],
    baseFinish: 'Saddle Tan',
    stockStatus: 'in_stock',
    featured: true,
    summary: '6–8 cards plus flat bill compartment, hand-burnished edges.',
    specs: {
      dimensions: '10.8 x 8.4 x 1.1 cm',
      material: '1.3 mm full-grain vegetable-tanned calfskin',
      lining: 'Skived raw leather interior, waxed linen thread',
      weight: '68 g',
    },
    artworkType: 'bifold',
    imageUrl:
      '/assets/aistudio/slim_full-grain_vegetable-tanned_leather_bifold_wallet_643c2afd.jpeg',
    imageAlt:
      'Slim Bifold Wallet open showing stitched card slots in Saddle Tan full-grain leather',
    gallery: [
      {
        id: 'sb-open',
        src: '/assets/aistudio/slim_full-grain_vegetable-tanned_leather_bifold_wallet_643c2afd.jpeg',
        alt: 'Slim Bifold Wallet open showing card slots in Saddle Tan',
        caption: 'Open interior',
        imgClass: 'object-center scale-100',
      },
      {
        id: 'sb-left',
        src: '/assets/aistudio/slim_full-grain_vegetable-tanned_leather_bifold_wallet_643c2afd.jpeg',
        alt: 'Slim Bifold Wallet close-up on layered skived card slots',
        caption: 'Card slots',
        imgClass: 'object-[26%_52%] scale-[1.35]',
      },
      {
        id: 'sb-stitch',
        src: '/assets/aistudio/slim_full-grain_vegetable-tanned_leather_bifold_wallet_643c2afd.jpeg',
        alt: 'Slim Bifold Wallet close-up on hand-burnished border and linen stitching',
        caption: 'Edge & stitch',
        imgClass: 'object-[72%_52%] scale-[1.35]',
      },
    ],
    reviews: [
      {
        id: 'sb-1',
        author: 'Nadia R.',
        rating: 5,
        finish: 'Saddle Tan',
        date: '21 Nov 2026',
        title: 'Disappears in a front pocket',
        body: 'Bought this to replace a bulky department-store wallet. Holds seven cards and folded bills with zero stretch or peeling.',
      },
      {
        id: 'sb-2',
        author: 'Ben P.',
        rating: 5,
        finish: 'Charcoal',
        date: '04 Oct 2026',
        title: 'Clean stitching and honest thickness',
        body: 'Edges are properly sanded and sealed. Took about a week for the card slots to mold to my cards.',
      },
      {
        id: 'sb-3',
        author: 'Tunde A.',
        rating: 4,
        finish: 'Espresso',
        date: '11 Jul 2026',
        title: 'Best for people carrying fewer cards',
        body: 'If you carry twelve cards this is not the right wallet. For six to eight it stays flat and crisp.',
      },
    ],
  },
  {
    id: 'zip-cardholder',
    name: 'Zip Cardholder',
    category: 'Wallets',
    priceUSD: 64,
    finishes: ['Espresso', 'Saddle Tan', 'Charcoal'],
    baseFinish: 'Espresso',
    stockStatus: 'in_stock',
    featured: false,
    summary: '4 exterior card slots plus brass-zipped coin and bill pocket.',
    specs: {
      dimensions: '11.2 x 7.8 x 0.8 cm',
      material: '1.3 mm full-grain vegetable-tanned cowhide',
      lining: 'Unlined finished flesh side with YKK brass zipper',
      weight: '54 g',
    },
    artworkType: 'coin-pouch',
    imageUrl: '/assets/aistudio/compact_leather_zip_cardholder_54635ac3.jpeg',
    imageAlt:
      'Zip Cardholder compact leather wallet in Espresso with antique brass zipper',
    gallery: [
      {
        id: 'zc-front',
        src: '/assets/aistudio/compact_leather_zip_cardholder_54635ac3.jpeg',
        alt: 'Zip Cardholder in Espresso showing card slots and brass pull',
        caption: 'Front profile',
        imgClass: 'object-center scale-100',
      },
      {
        id: 'zc-zip',
        src: '/assets/aistudio/compact_leather_zip_cardholder_54635ac3.jpeg',
        alt: 'Zip Cardholder close-up on antique brass YKK zipper pull',
        caption: 'Brass zipper',
        imgClass: 'object-[42%_26%] scale-[1.4]',
      },
      {
        id: 'zc-edge',
        src: '/assets/aistudio/compact_leather_zip_cardholder_54635ac3.jpeg',
        alt: 'Zip Cardholder close-up on card slots and perimeter stitching',
        caption: 'Slots & edge',
        imgClass: 'object-[64%_60%] scale-[1.35]',
      },
    ],
    reviews: [
      {
        id: 'zc-1',
        author: 'Samuel K.',
        rating: 5,
        finish: 'Espresso',
        date: '07 Oct 2026',
        title: 'Zipper glides cleanly around corners',
        body: 'Great catch-all for transit cards, folded notes, and spare coins when traveling light.',
      },
      {
        id: 'zc-2',
        author: 'Rachel L.',
        rating: 4,
        finish: 'Charcoal',
        date: '19 May 2026',
        title: 'Simple and sturdy',
        body: 'Small enough to slip into a jacket pocket or the front zip pocket of a tote without bulk.',
      },
    ],
  },
  {
    id: 'cabin-weekender',
    name: 'Cabin Weekender',
    category: 'Travel',
    priceUSD: 310,
    finishes: ['Espresso', 'Saddle Tan'],
    baseFinish: 'Espresso',
    stockStatus: 'low_stock',
    stockCount: 2,
    featured: true,
    summary: '42L overhead carry-on with wide zip opening and rolled handles.',
    specs: {
      dimensions: '52 x 26 x 25 cm',
      material: '2.0 mm full-grain vegetable-tanned cowhide',
      lining: 'Heavyweight 12 oz undyed cotton twill',
      weight: '1.90 kg',
    },
    artworkType: 'weekender',
    imageUrl: '/assets/aistudio/leather_weekender_duffel_bag__d27cee4f.jpeg',
    imageAlt:
      'Cabin Weekender full-grain leather duffel bag in Espresso with rolled handles and detachable shoulder strap',
    gallery: [
      {
        id: 'cw-front',
        src: '/assets/aistudio/leather_weekender_duffel_bag__d27cee4f.jpeg',
        alt: 'Cabin Weekender duffel bag in Espresso with shoulder strap',
        caption: 'Front profile',
        imgClass: 'object-center scale-100',
      },
      {
        id: 'cw-handles',
        src: '/assets/aistudio/leather_weekender_duffel_bag__d27cee4f.jpeg',
        alt: 'Cabin Weekender close-up on rolled handles and brass double zipper',
        caption: 'Handles & zip',
        imgClass: 'object-[50%_28%] scale-[1.38]',
      },
      {
        id: 'cw-strap',
        src: '/assets/aistudio/leather_weekender_duffel_bag__d27cee4f.jpeg',
        alt: 'Cabin Weekender close-up on detachable padded shoulder strap and brass buckle',
        caption: 'Shoulder strap',
        imgClass: 'object-[76%_74%] scale-[1.35]',
      },
    ],
    reviews: [
      {
        id: 'cw-1',
        author: 'Claire B.',
        rating: 5,
        finish: 'Saddle Tan',
        date: '09 Nov 2026',
        title: 'Fits three nights easily in overhead bins',
        body: 'The wide mouth zipper means I can actually see everything inside without rummaging. Fits under regional train racks and overhead bins cleanly.',
      },
      {
        id: 'cw-2',
        author: 'Samuel K.',
        rating: 5,
        finish: 'Espresso',
        date: '27 Sep 2026',
        title: 'Solid brass feet keep the base clean',
        body: 'Appreciated the metal studs along the bottom when setting it down at stations. Espresso looks deep brown in daylight.',
      },
    ],
  },
  {
    id: 'zippered-dopp-kit',
    name: 'Leather Dopp Kit',
    category: 'Travel',
    priceUSD: 118,
    finishes: ['Charcoal', 'Saddle Tan', 'Espresso'],
    baseFinish: 'Charcoal',
    stockStatus: 'low_stock',
    stockCount: 2,
    featured: false,
    summary: 'Water-resistant lined toiletry case with side pull tab.',
    specs: {
      dimensions: '24 x 12 x 11 cm',
      material: '1.6 mm oiled full-grain cowhide',
      lining: 'Wipe-clean waxed cotton ripstop',
      weight: '310 g',
    },
    artworkType: 'dopp-kit',
    imageUrl:
      '/assets/aistudio/rectangular_leather_dopp_kit_toiletry_bag__4b726140.jpeg',
    imageAlt:
      'Leather Dopp Kit rectangular toiletry bag in Charcoal with brass zipper and side grab loop',
    gallery: [
      {
        id: 'dk-front',
        src: '/assets/aistudio/rectangular_leather_dopp_kit_toiletry_bag__4b726140.jpeg',
        alt: 'Leather Dopp Kit in Charcoal showing rectangular silhouette and side grab loop',
        caption: 'Front profile',
        imgClass: 'object-center scale-100',
      },
      {
        id: 'dk-loop',
        src: '/assets/aistudio/rectangular_leather_dopp_kit_toiletry_bag__4b726140.jpeg',
        alt: 'Leather Dopp Kit close-up on brass zipper teeth and side grab loop',
        caption: 'Zip & grab loop',
        imgClass: 'object-[76%_56%] scale-[1.35]',
      },
      {
        id: 'dk-seam',
        src: '/assets/aistudio/rectangular_leather_dopp_kit_toiletry_bag__4b726140.jpeg',
        alt: 'Leather Dopp Kit close-up on oiled full-grain hide and bottom seam',
        caption: 'Grain & seam',
        imgClass: 'object-[34%_58%] scale-[1.32]',
      },
    ],
    reviews: [
      {
        id: 'dk-1',
        author: 'Martin G.',
        rating: 5,
        finish: 'Espresso',
        date: '11 Nov 2026',
        title: 'Fits full-size toothbrush and travel bottles',
        body: 'The waxed interior lining handles damp sinks well. Zip pull feels substantial.',
      },
      {
        id: 'dk-2',
        author: 'Omar S.',
        rating: 5,
        finish: 'Charcoal',
        date: '25 Aug 2026',
        title: 'Structured and easy to pack',
        body: 'Holds its shape inside a half-packed duffel and opens wide enough to see everything inside.',
      },
    ],
  },
  {
    id: 'passport-folio',
    name: 'Passport Folio',
    category: 'Travel',
    priceUSD: 92,
    finishes: ['Saddle Tan', 'Charcoal'],
    baseFinish: 'Saddle Tan',
    stockStatus: 'sold_out',
    featured: false,
    summary: 'Two passport sleeves, boarding pass slot, and card pockets.',
    specs: {
      dimensions: '14.5 x 10.5 x 1.2 cm',
      material: '1.4 mm full-grain vegetable-tanned cowhide',
      lining: 'Suede-backed leather slots',
      weight: '95 g',
    },
    artworkType: 'passport',
    imageUrl:
      '/assets/aistudio/full-grain_leather_passport_folio_cover_48f97032.jpeg',
    imageAlt:
      'Passport Folio full-grain leather travel cover open in Saddle Tan showing card and passport slots',
    gallery: [
      {
        id: 'pf-open',
        src: '/assets/aistudio/full-grain_leather_passport_folio_cover_48f97032.jpeg',
        alt: 'Passport Folio open view in Saddle Tan leather',
        caption: 'Open interior',
        imgClass: 'object-center scale-100',
      },
      {
        id: 'pf-left',
        src: '/assets/aistudio/full-grain_leather_passport_folio_cover_48f97032.jpeg',
        alt: 'Passport Folio close-up on passport sleeve and card pockets',
        caption: 'Passport sleeves',
        imgClass: 'object-[26%_52%] scale-[1.35]',
      },
      {
        id: 'pf-right',
        src: '/assets/aistudio/full-grain_leather_passport_folio_cover_48f97032.jpeg',
        alt: 'Passport Folio close-up on boarding pass slot and stitched perimeter',
        caption: 'Card & stitch',
        imgClass: 'object-[70%_44%] scale-[1.35]',
      },
    ],
    reviews: [
      {
        id: 'pf-1',
        author: 'Omar S.',
        rating: 5,
        finish: 'Saddle Tan',
        date: '12 Aug 2026',
        title: 'Keeps both passports and boarding passes flat',
        body: 'Took this on three international trips this year. Easy to pull a passport at immigration without catching the corners.',
      },
      {
        id: 'pf-2',
        author: 'Claire B.',
        rating: 4,
        finish: 'Charcoal',
        date: '05 Jun 2026',
        title: 'Slim fit for coat pockets',
        body: 'Built cleanly with tight edge stitching and zero extra bulk when carrying boarding passes.',
      },
    ],
  },
  {
    id: 'beeswax-leather-balm',
    name: 'Beeswax Leather Balm',
    category: 'Care & Accessories',
    priceUSD: 18,
    finishes: ['Saddle Tan'],
    baseFinish: 'Saddle Tan',
    stockStatus: 'in_stock',
    featured: false,
    summary: 'Neutral 100 ml jar made with beeswax, lanolin, and sweet almond oil.',
    specs: {
      dimensions: '7.5 x 7.5 x 5.2 cm (100 ml)',
      material: 'Unscented beeswax, lanolin, cold-pressed oil',
      lining: 'Amber glass jar with matte metal screw lid',
      weight: '185 g',
    },
    artworkType: 'balm',
    imageUrl:
      '/assets/aistudio/amber_glass_jar_of_natural_beeswax_leather_conditioner_balm_0027f598.jpeg',
    imageAlt:
      'Beeswax Leather Balm in an open amber glass jar with matte black metal lid',
    gallery: [
      {
        id: 'bb-jar',
        src: '/assets/aistudio/amber_glass_jar_of_natural_beeswax_leather_conditioner_balm_0027f598.jpeg',
        alt: 'Beeswax Leather Balm open amber glass jar on stone',
        caption: 'Jar & lid',
        imgClass: 'object-center scale-100',
      },
      {
        id: 'bb-texture',
        src: '/assets/aistudio/amber_glass_jar_of_natural_beeswax_leather_conditioner_balm_0027f598.jpeg',
        alt: 'Close-up of neutral beeswax leather conditioning balm',
        caption: 'Balm texture',
        imgClass: 'object-[50%_58%] scale-[1.4]',
      },
      {
        id: 'bb-glass',
        src: '/assets/aistudio/amber_glass_jar_of_natural_beeswax_leather_conditioner_balm_0027f598.jpeg',
        alt: 'Amber glass jar rim and matte metal screw cap detail',
        caption: 'Glass & seal',
        imgClass: 'object-[68%_46%] scale-[1.32]',
      },
    ],
    reviews: [
      {
        id: 'bb-1',
        author: 'Hannah M.',
        rating: 5,
        finish: 'Saddle Tan',
        date: '02 Nov 2026',
        title: 'Revives dry corners without darkening much',
        body: 'A little goes a long way. Rubbed a light coat onto my messenger straps before winter rain and it buffed clean in five minutes.',
      },
      {
        id: 'bb-2',
        author: 'David O.',
        rating: 5,
        finish: 'Saddle Tan',
        date: '14 Jul 2026',
        title: 'No artificial perfume or grease residue',
        body: 'Absorbs cleanly into vegetable-tanned leather with a faint natural beeswax scent.',
      },
    ],
  },
  {
    id: 'horsehair-buffing-brush',
    name: 'Horsehair Buffing Brush',
    category: 'Care & Accessories',
    priceUSD: 28,
    finishes: ['Espresso'],
    baseFinish: 'Espresso',
    stockStatus: 'in_stock',
    featured: false,
    summary: 'Soft densely packed horsehair bristles on an oiled beechwood block.',
    specs: {
      dimensions: '15.0 x 5.0 x 4.0 cm',
      material: '100% horsehair bristles, solid beechwood handle',
      lining: 'Contoured grip edge',
      weight: '145 g',
    },
    artworkType: 'brush',
    imageUrl: '/assets/aistudio/leather_care_buffing_brush__fb8f3ff5.jpeg',
    imageAlt:
      'Horsehair Buffing Brush with contoured natural wood handle and dark bristles',
    gallery: [
      {
        id: 'hb-studio',
        src: '/assets/aistudio/leather_care_buffing_brush__fb8f3ff5.jpeg',
        alt: 'Horsehair Buffing Brush side profile on warm stone surface',
        caption: 'Side profile',
        imgClass: 'object-center scale-100',
      },
      {
        id: 'hb-bristles',
        src: '/assets/aistudio/leather_care_buffing_brush__fb8f3ff5.jpeg',
        alt: 'Close-up of soft horsehair bristles and oiled beechwood grip',
        caption: 'Bristle detail',
        imgClass: 'object-[56%_62%] scale-[1.36]',
      },
      {
        id: 'hb-handle',
        src: '/assets/aistudio/leather_care_buffing_brush__fb8f3ff5.jpeg',
        alt: 'Close-up of contoured beechwood block handle',
        caption: 'Beechwood grip',
        imgClass: 'object-[44%_36%] scale-[1.32]',
      },
    ],
    reviews: [
      {
        id: 'hb-1',
        author: 'Ben P.',
        rating: 5,
        finish: 'Espresso',
        date: '20 Oct 2026',
        title: 'Quick sheen after applying balm',
        body: 'Removes dust from bag seams without scratching the hide.',
      },
      {
        id: 'hb-2',
        author: 'Claire B.',
        rating: 5,
        finish: 'Espresso',
        date: '08 Aug 2026',
        title: 'Solid in the hand',
        body: 'Works equally well on leather boots and our weekender bag.',
      },
    ],
  },
];

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}
