-- ComfortCare – Wearable Period Care
-- Seed Data (all prices in BDT are clearly marked as placeholders to be confirmed)
-- Run this after supabase/schema.sql in the Supabase SQL Editor.

-- Clear existing seed items safely (idempotent reset for catalog only)
delete from public.product_images;
delete from public.product_variants;
delete from public.products;
delete from public.categories;

-- ============================================================================
-- 1. CATEGORIES
-- ============================================================================
insert into public.categories (id, slug, name, description, sort_order) values
  (
    '11111111-1111-4111-8111-111111111101',
    'starter-kits',
    'Starter Kits',
    'Complete wearable period care bundles with shorts, replacement pads, reusable storage pouch, and visual guide.',
    1
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'period-shorts',
    'Period Shorts',
    'Soft cotton short-pant-style period underwear featuring an inner fabric pocket for replaceable sanitary pads.',
    2
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'replacement-pads',
    'Replacement Pads',
    'Unscented, soft-top replacement sanitary pads shaped to tuck neatly into ComfortCare Period Shorts.',
    3
  );

-- ============================================================================
-- 2. PRODUCTS
-- ============================================================================
insert into public.products (
  id, category_id, slug, name, subtitle, description,
  features, whats_included, materials_note, care_note,
  is_featured, price_is_placeholder, is_active
) values
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'comfortcare-starter-kit',
    'ComfortCare Starter Kit',
    'Complete set for gentle, predictable period care at home or school',
    'Everything needed to begin a calmer period routine. Includes soft cotton period shorts with an inner pad pocket, replacement pads that swap separately from the shorts, a matching reusable drawstring pouch for clean or used items, and a step-by-step illustrated menstrual hygiene guide.',
    '["Tag-free waistband", "Inner pad pocket", "Visual care guide included", "Reusable storage pouch"]'::jsonb,
    '["2–3 ComfortCare Period Shorts (selectable pack)", "8 Replacement Pads", "1 Matching reusable storage pouch", "1 Illustrated menstrual hygiene guide"]'::jsonb,
    'Soft cotton outer fabric and inner pocket lining (exact fabric blend percentage to be confirmed).',
    'Rinse shorts in cool water after use and gentle wash with mild detergent; full care label instructions to be confirmed.',
    true,
    true,
    true
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111102',
    'comfortcare-period-shorts',
    'ComfortCare Period Shorts',
    'Short-pant-style cotton underwear with a built-in inner pad pocket',
    'Designed with comfort, convenience, and sensory-conscious wear in mind. These soft cotton boyshort-style shorts feature a smooth, tag-free waistband, flat seams, and an inner fabric pocket that holds a replaceable sanitary pad securely in place without needing to change the shorts each time.',
    '["Tag-free waistband", "Flat seams", "Inner pad pocket", "Breathable cotton feel"]'::jsonb,
    '["1 pair of ComfortCare Period Shorts in your selected colour and size"]'::jsonb,
    'Soft breathable cotton construction with an integrated inner fabric pocket (final GSM and fibre blend to be confirmed).',
    'Wash before first wear. Do not bleach or iron pocket lining; detailed washing temperatures to be confirmed.',
    false,
    true,
    true
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111103',
    'replacement-pads',
    'ComfortCare Replacement Pads',
    'Unscented cotton-top sanitary pads made to fit the inner pocket',
    'Swap only the pad while keeping the comfortable period shorts on. Our replacement pads are unscented and shaped to slide cleanly inside the inner pocket of ComfortCare Period Shorts, available as a single 8-pad pack or a value 24-pad multipack.',
    '["Unscented", "Soft cotton-feel top", "Pocket-compatible shape", "Individually wrapped"]'::jsonb,
    '["Available in Single Pack (8 pads) or Multipack (24 pads)"]'::jsonb,
    'Soft unscented top layer with absorbent core (exact layer specifications to be confirmed).',
    'Change pad regularly based on personal comfort. Wrap used pad and place in a waste bin; do not flush.',
    false,
    true,
    true
  );

-- ============================================================================
-- 3. PRODUCT VARIANTS (Placeholder BDT prices clearly marked)
-- ============================================================================
insert into public.product_variants (
  product_id, sku, colour, colour_hex, size, fit, price_bdt, stock, is_default
) values
  -- Starter Kit (Lavender & Dusty Pink, sizes S-XL, Regular & Relaxed fits)
  ('22222222-2222-4222-8222-222222222201', 'CC-KIT-LAV-S',  'Lavender',   '#C8A9E8', 'S',  'Regular', 1650, 25, false),
  ('22222222-2222-4222-8222-222222222201', 'CC-KIT-LAV-M',  'Lavender',   '#C8A9E8', 'M',  'Regular', 1650, 30, true),
  ('22222222-2222-4222-8222-222222222201', 'CC-KIT-LAV-L',  'Lavender',   '#C8A9E8', 'L',  'Relaxed', 1650, 24, false),
  ('22222222-2222-4222-8222-222222222201', 'CC-KIT-LAV-XL', 'Lavender',   '#C8A9E8', 'XL', 'Relaxed', 1650, 18, false),
  ('22222222-2222-4222-8222-222222222201', 'CC-KIT-PNK-S',  'Dusty Pink', '#F3D4E0', 'S',  'Regular', 1650, 20, false),
  ('22222222-2222-4222-8222-222222222201', 'CC-KIT-PNK-M',  'Dusty Pink', '#F3D4E0', 'M',  'Regular', 1650, 28, false),
  ('22222222-2222-4222-8222-222222222201', 'CC-KIT-PNK-L',  'Dusty Pink', '#F3D4E0', 'L',  'Relaxed', 1650, 22, false),
  ('22222222-2222-4222-8222-222222222201', 'CC-KIT-PNK-XL', 'Dusty Pink', '#F3D4E0', 'XL', 'Relaxed', 1650, 16, false),

  -- Period Shorts (Lavender & Dusty Pink, sizes S-XL, Snug/Regular/Relaxed)
  ('22222222-2222-4222-8222-222222222202', 'CC-SHRT-LAV-S',  'Lavender',   '#C8A9E8', 'S',  'Snug',    580, 40, false),
  ('22222222-2222-4222-8222-222222222202', 'CC-SHRT-LAV-M',  'Lavender',   '#C8A9E8', 'M',  'Regular', 580, 45, true),
  ('22222222-2222-4222-8222-222222222202', 'CC-SHRT-LAV-L',  'Lavender',   '#C8A9E8', 'L',  'Relaxed', 580, 35, false),
  ('22222222-2222-4222-8222-222222222202', 'CC-SHRT-LAV-XL', 'Lavender',   '#C8A9E8', 'XL', 'Relaxed', 580, 25, false),
  ('22222222-2222-4222-8222-222222222202', 'CC-SHRT-PNK-S',  'Dusty Pink', '#F3D4E0', 'S',  'Snug',    580, 35, false),
  ('22222222-2222-4222-8222-222222222202', 'CC-SHRT-PNK-M',  'Dusty Pink', '#F3D4E0', 'M',  'Regular', 580, 40, false),
  ('22222222-2222-4222-8222-222222222202', 'CC-SHRT-PNK-L',  'Dusty Pink', '#F3D4E0', 'L',  'Relaxed', 580, 30, false),
  ('22222222-2222-4222-8222-222222222202', 'CC-SHRT-PNK-XL', 'Dusty Pink', '#F3D4E0', 'XL', 'Relaxed', 580, 22, false),

  -- Replacement Pads (Single Pack 8 pads & Multipack 24 pads)
  ('22222222-2222-4222-8222-222222222203', 'CC-PAD-SINGLE-8',  'Soft White', '#D9EAF7', 'Single Pack (8 pads)',  'Regular', 220, 60, true),
  ('22222222-2222-4222-8222-222222222203', 'CC-PAD-MULTI-24',  'Soft White', '#D9EAF7', 'Multipack (24 pads)',   'Regular', 590, 45, false);

-- ============================================================================
-- 4. PRODUCT IMAGES
-- ============================================================================
insert into public.product_images (product_id, url, alt_text, colour_tag, sort_order) values
  -- Starter Kit images
  ('22222222-2222-4222-8222-222222222201', '/src/assets/images/hero_comfortcare_kit_1795776532729.jpg', 'ComfortCare Starter Kit flat lay with lavender and dusty pink period shorts, replacement pads, drawstring pouch, and illustrated care guide', null, 1),
  ('22222222-2222-4222-8222-222222222201', '/src/assets/images/product_pocket_closeup_1795776531878.jpg', 'Close-up of the inner cotton pocket inside lavender period shorts holding a replaceable sanitary pad', 'Lavender', 2),
  ('22222222-2222-4222-8222-222222222201', '/src/assets/images/product_visual_guide_1795776534357.jpg', 'Open illustrated menstrual hygiene guide booklet beside folded cotton shorts and storage pouch', null, 3),

  -- Period Shorts images
  ('22222222-2222-4222-8222-222222222202', '/src/assets/images/product_shorts_lavender_1795776531518.jpg', 'ComfortCare Period Shorts in Lavender with tag-free wide waistband and flat seams', 'Lavender', 1),
  ('22222222-2222-4222-8222-222222222202', '/src/assets/images/product_shorts_pink_1795776529286.jpg', 'ComfortCare Period Shorts in Dusty Pink with smooth cotton finish and gentle waistband', 'Dusty Pink', 2),
  ('22222222-2222-4222-8222-222222222202', '/src/assets/images/product_pocket_closeup_1795776531878.jpg', 'Close-up of the breathable cotton inner pocket holding a replacement pad securely', 'Lavender', 3),

  -- Replacement Pads images
  ('22222222-2222-4222-8222-222222222203', '/src/assets/images/product_pads_pack_1795776533533.jpg', 'ComfortCare Replacement Pads wrapped in pastel baby blue and lavender sleeves alongside a cotton pouch', 'Soft White', 1),
  ('22222222-2222-4222-8222-222222222203', '/src/assets/images/product_pocket_closeup_1795776531878.jpg', 'Replacement sanitary pad positioned neatly inside the inner fabric pocket of ComfortCare shorts', null, 2);
