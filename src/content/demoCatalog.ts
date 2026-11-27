import { Category, Product } from '../shared/types';
import { PRODUCT_MEDIA } from './productMedia';

/**
 * Fallback sample catalog used ONLY when Supabase credentials are not configured yet
 * (clearly labelled with the "Demo preview: sample data, not connected to a database." banner).
 */
export const DEMO_CATEGORIES: Category[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    slug: 'starter-kits',
    name: 'Starter Kits',
    description:
      'Complete wearable period care bundles with shorts, replacement pads, reusable storage pouch, and visual guide.',
    sortOrder: 1,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    slug: 'period-shorts',
    name: 'Period Shorts',
    description:
      'Soft cotton short-pant-style period underwear featuring an inner fabric pocket for replaceable sanitary pads.',
    sortOrder: 2,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    slug: 'replacement-pads',
    name: 'Replacement Pads',
    description:
      'Unscented, soft-top replacement sanitary pads shaped to tuck neatly into ComfortCare Period Shorts.',
    sortOrder: 3,
  },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    slug: 'comfortcare-starter-kit',
    categoryId: '11111111-1111-4111-8111-111111111101',
    categoryName: 'Starter Kits',
    categorySlug: 'starter-kits',
    name: 'ComfortCare Starter Kit',
    subtitle: 'Complete set for gentle, predictable period care at home or school',
    description:
      'Everything needed to begin a calmer period routine. Includes soft cotton period shorts with an inner pad pocket, replacement pads that swap separately from the shorts, a matching reusable drawstring pouch for clean or used items, and a step-by-step illustrated menstrual hygiene guide.',
    features: [
      'Tag-free waistband',
      'Inner pad pocket',
      'Visual care guide included',
      'Reusable storage pouch',
    ],
    whatsIncluded: [
      '2–3 ComfortCare Period Shorts (selectable pack)',
      '8 Replacement Pads',
      '1 Matching reusable storage pouch',
      '1 Illustrated menstrual hygiene guide',
    ],
    materialsNote:
      'Soft cotton outer fabric and inner pocket lining (exact fabric blend percentage to be confirmed).',
    careNote:
      'Rinse shorts in cool water after use and gentle wash with mild detergent; full care label instructions to be confirmed.',
    isFeatured: true,
    priceIsPlaceholder: true,
    variants: [
      { id: 'v-kit-lav-s', productId: '22222222-2222-4222-8222-222222222201', sku: 'CC-KIT-LAV-S', colour: 'Lavender', colourHex: '#C8A9E8', size: 'S', fit: 'Regular', priceBdt: 1650, stock: 25, isDefault: false },
      { id: 'v-kit-lav-m', productId: '22222222-2222-4222-8222-222222222201', sku: 'CC-KIT-LAV-M', colour: 'Lavender', colourHex: '#C8A9E8', size: 'M', fit: 'Regular', priceBdt: 1650, stock: 30, isDefault: true },
      { id: 'v-kit-lav-l', productId: '22222222-2222-4222-8222-222222222201', sku: 'CC-KIT-LAV-L', colour: 'Lavender', colourHex: '#C8A9E8', size: 'L', fit: 'Relaxed', priceBdt: 1650, stock: 24, isDefault: false },
      { id: 'v-kit-lav-xl', productId: '22222222-2222-4222-8222-222222222201', sku: 'CC-KIT-LAV-XL', colour: 'Lavender', colourHex: '#C8A9E8', size: 'XL', fit: 'Relaxed', priceBdt: 1650, stock: 18, isDefault: false },
      { id: 'v-kit-pnk-s', productId: '22222222-2222-4222-8222-222222222201', sku: 'CC-KIT-PNK-S', colour: 'Dusty Pink', colourHex: '#F3D4E0', size: 'S', fit: 'Regular', priceBdt: 1650, stock: 20, isDefault: false },
      { id: 'v-kit-pnk-m', productId: '22222222-2222-4222-8222-222222222201', sku: 'CC-KIT-PNK-M', colour: 'Dusty Pink', colourHex: '#F3D4E0', size: 'M', fit: 'Regular', priceBdt: 1650, stock: 28, isDefault: false },
      { id: 'v-kit-pnk-l', productId: '22222222-2222-4222-8222-222222222201', sku: 'CC-KIT-PNK-L', colour: 'Dusty Pink', colourHex: '#F3D4E0', size: 'L', fit: 'Relaxed', priceBdt: 1650, stock: 22, isDefault: false },
      { id: 'v-kit-pnk-xl', productId: '22222222-2222-4222-8222-222222222201', sku: 'CC-KIT-PNK-XL', colour: 'Dusty Pink', colourHex: '#F3D4E0', size: 'XL', fit: 'Relaxed', priceBdt: 1650, stock: 16, isDefault: false },
    ],
    images: [
      { id: 'img-kit-1', productId: '22222222-2222-4222-8222-222222222201', url: PRODUCT_MEDIA.heroStarterKit.url, altText: PRODUCT_MEDIA.heroStarterKit.alt, colourTag: null, sortOrder: 1 },
      { id: 'img-kit-2', productId: '22222222-2222-4222-8222-222222222201', url: PRODUCT_MEDIA.pocketCloseup.url, altText: PRODUCT_MEDIA.pocketCloseup.alt, colourTag: 'Lavender', sortOrder: 2 },
      { id: 'img-kit-3', productId: '22222222-2222-4222-8222-222222222201', url: PRODUCT_MEDIA.visualGuide.url, altText: PRODUCT_MEDIA.visualGuide.alt, colourTag: null, sortOrder: 3 },
    ],
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    slug: 'comfortcare-period-shorts',
    categoryId: '11111111-1111-4111-8111-111111111102',
    categoryName: 'Period Shorts',
    categorySlug: 'period-shorts',
    name: 'ComfortCare Period Shorts',
    subtitle: 'Short-pant-style cotton underwear with a built-in inner pad pocket',
    description:
      'Designed with comfort, convenience, and sensory-conscious wear in mind. These soft cotton boyshort-style shorts feature a smooth, tag-free waistband, flat seams, and an inner fabric pocket that holds a replaceable sanitary pad securely in place without needing to change the shorts each time.',
    features: [
      'Tag-free waistband',
      'Flat seams',
      'Inner pad pocket',
      'Breathable cotton feel',
    ],
    whatsIncluded: ['1 pair of ComfortCare Period Shorts in your selected colour and size'],
    materialsNote:
      'Soft breathable cotton construction with an integrated inner fabric pocket (final GSM and fibre blend to be confirmed).',
    careNote:
      'Wash before first wear. Do not bleach or iron pocket lining; detailed washing temperatures to be confirmed.',
    isFeatured: false,
    priceIsPlaceholder: true,
    variants: [
      { id: 'v-shrt-lav-s', productId: '22222222-2222-4222-8222-222222222202', sku: 'CC-SHRT-LAV-S', colour: 'Lavender', colourHex: '#C8A9E8', size: 'S', fit: 'Snug', priceBdt: 580, stock: 40, isDefault: false },
      { id: 'v-shrt-lav-m', productId: '22222222-2222-4222-8222-222222222202', sku: 'CC-SHRT-LAV-M', colour: 'Lavender', colourHex: '#C8A9E8', size: 'M', fit: 'Regular', priceBdt: 580, stock: 45, isDefault: true },
      { id: 'v-shrt-lav-l', productId: '22222222-2222-4222-8222-222222222202', sku: 'CC-SHRT-LAV-L', colour: 'Lavender', colourHex: '#C8A9E8', size: 'L', fit: 'Relaxed', priceBdt: 580, stock: 35, isDefault: false },
      { id: 'v-shrt-lav-xl', productId: '22222222-2222-4222-8222-222222222202', sku: 'CC-SHRT-LAV-XL', colour: 'Lavender', colourHex: '#C8A9E8', size: 'XL', fit: 'Relaxed', priceBdt: 580, stock: 25, isDefault: false },
      { id: 'v-shrt-pnk-s', productId: '22222222-2222-4222-8222-222222222202', sku: 'CC-SHRT-PNK-S', colour: 'Dusty Pink', colourHex: '#F3D4E0', size: 'S', fit: 'Snug', priceBdt: 580, stock: 35, isDefault: false },
      { id: 'v-shrt-pnk-m', productId: '22222222-2222-4222-8222-222222222202', sku: 'CC-SHRT-PNK-M', colour: 'Dusty Pink', colourHex: '#F3D4E0', size: 'M', fit: 'Regular', priceBdt: 580, stock: 40, isDefault: false },
      { id: 'v-shrt-pnk-l', productId: '22222222-2222-4222-8222-222222222202', sku: 'CC-SHRT-PNK-L', colour: 'Dusty Pink', colourHex: '#F3D4E0', size: 'L', fit: 'Relaxed', priceBdt: 580, stock: 30, isDefault: false },
      { id: 'v-shrt-pnk-xl', productId: '22222222-2222-4222-8222-222222222202', sku: 'CC-SHRT-PNK-XL', colour: 'Dusty Pink', colourHex: '#F3D4E0', size: 'XL', fit: 'Relaxed', priceBdt: 580, stock: 22, isDefault: false },
    ],
    images: [
      { id: 'img-shrt-1', productId: '22222222-2222-4222-8222-222222222202', url: PRODUCT_MEDIA.shortsLavender.url, altText: PRODUCT_MEDIA.shortsLavender.alt, colourTag: 'Lavender', sortOrder: 1 },
      { id: 'img-shrt-2', productId: '22222222-2222-4222-8222-222222222202', url: PRODUCT_MEDIA.shortsDustyPink.url, altText: PRODUCT_MEDIA.shortsDustyPink.alt, colourTag: 'Dusty Pink', sortOrder: 2 },
      { id: 'img-shrt-3', productId: '22222222-2222-4222-8222-222222222202', url: PRODUCT_MEDIA.pocketCloseup.url, altText: PRODUCT_MEDIA.pocketCloseup.alt, colourTag: 'Lavender', sortOrder: 3 },
    ],
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    slug: 'replacement-pads',
    categoryId: '11111111-1111-4111-8111-111111111103',
    categoryName: 'Replacement Pads',
    categorySlug: 'replacement-pads',
    name: 'ComfortCare Replacement Pads',
    subtitle: 'Unscented cotton-top sanitary pads made to fit the inner pocket',
    description:
      'Swap only the pad while keeping the comfortable period shorts on. Our replacement pads are unscented and shaped to slide cleanly inside the inner pocket of ComfortCare Period Shorts, available as a single 8-pad pack or a value 24-pad multipack.',
    features: [
      'Unscented',
      'Soft cotton-feel top',
      'Pocket-compatible shape',
      'Individually wrapped',
    ],
    whatsIncluded: ['Available in Single Pack (8 pads) or Multipack (24 pads)'],
    materialsNote:
      'Soft unscented top layer with absorbent core (exact layer specifications to be confirmed).',
    careNote:
      'Change pad regularly based on personal comfort. Wrap used pad and place in a waste bin; do not flush.',
    isFeatured: false,
    priceIsPlaceholder: true,
    variants: [
      { id: 'v-pad-single', productId: '22222222-2222-4222-8222-222222222203', sku: 'CC-PAD-SINGLE-8', colour: 'Soft White', colourHex: '#D9EAF7', size: 'Single Pack (8 pads)', fit: 'Regular', priceBdt: 220, stock: 60, isDefault: true },
      { id: 'v-pad-multi', productId: '22222222-2222-4222-8222-222222222203', sku: 'CC-PAD-MULTI-24', colour: 'Soft White', colourHex: '#D9EAF7', size: 'Multipack (24 pads)', fit: 'Regular', priceBdt: 590, stock: 45, isDefault: false },
    ],
    images: [
      { id: 'img-pad-1', productId: '22222222-2222-4222-8222-222222222203', url: PRODUCT_MEDIA.padsAndPouch.url, altText: PRODUCT_MEDIA.padsAndPouch.alt, colourTag: 'Soft White', sortOrder: 1 },
      { id: 'img-pad-2', productId: '22222222-2222-4222-8222-222222222203', url: PRODUCT_MEDIA.pocketCloseup.url, altText: PRODUCT_MEDIA.pocketCloseup.alt, colourTag: null, sortOrder: 2 },
    ],
  },
];
