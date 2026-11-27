/**
 * ComfortCare Product & Editorial Image Registry
 * --------------------------------------------------------------------------
 * To swap in real product photography later:
 * 1. Place your new JPG/WebP files inside `public/images/` or `src/assets/images/`.
 * 2. Update the URL paths below in one single place.
 * 3. Update the `alt` text to accurately describe each new photograph.
 */

export const PRODUCT_MEDIA = {
  heroStarterKit: {
    url: '/src/assets/images/hero_comfortcare_kit_1795776532729.jpg',
    alt: 'ComfortCare Starter Kit flat lay on cream linen showing lavender and dusty pink period shorts, replacement pads, reusable drawstring pouch, and illustrated guide card.',
  },
  shortsLavender: {
    url: '/src/assets/images/product_shorts_lavender_1795776531518.jpg',
    alt: 'ComfortCare Period Shorts in calm Lavender with a smooth tag-free waistband and flat seams.',
  },
  shortsDustyPink: {
    url: '/src/assets/images/product_shorts_pink_1795776529286.jpg',
    alt: 'ComfortCare Period Shorts in Dusty Pink with soft cotton finish and gentle wide waistband.',
  },
  pocketCloseup: {
    url: '/src/assets/images/product_pocket_closeup_1795776531878.jpg',
    alt: 'Close-up inside ComfortCare Lavender shorts showing the inner cotton fabric pocket holding a replaceable sanitary pad.',
  },
  padsAndPouch: {
    url: '/src/assets/images/product_pads_pack_1795776533533.jpg',
    alt: 'ComfortCare Replacement Pads in pastel lavender and baby blue wraps beside a reusable cotton drawstring storage pouch.',
  },
  visualGuide: {
    url: '/src/assets/images/product_visual_guide_1795776534357.jpg',
    alt: 'Open illustrated period care guide booklet showing calm visual steps beside folded cotton shorts and pouch.',
  },
} as const;
