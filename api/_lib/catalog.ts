import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  CartItem,
  CartSummary,
  Category,
  Product,
  ProductFit,
  ProductImage,
  ProductVariant,
} from '../../src/shared/types.js';
import { calculateDeliveryChargeBdt, FREE_DELIVERY_THRESHOLD_BDT } from './pricing.js';

interface RawCategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  sort_order: number;
}

interface RawVariantRow {
  id: string;
  product_id: string;
  sku: string;
  colour: string;
  colour_hex: string;
  size: string;
  fit: ProductFit;
  price_bdt: number;
  stock: number;
  is_default: boolean;
}

interface RawImageRow {
  id: string;
  product_id: string;
  url: string;
  alt_text: string;
  colour_tag: string | null;
  sort_order: number;
}

interface RawProductRow {
  id: string;
  category_id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  features: unknown;
  whats_included: unknown;
  materials_note: string;
  care_note: string;
  is_featured: boolean;
  price_is_placeholder: boolean;
  categories?: { name: string; slug: string } | { name: string; slug: string }[] | null;
  product_variants?: RawVariantRow[];
  product_images?: RawImageRow[];
}

export function mapCategory(row: RawCategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
  };
}

export function mapVariant(row: RawVariantRow): ProductVariant {
  return {
    id: row.id,
    productId: row.product_id,
    sku: row.sku,
    colour: row.colour,
    colourHex: row.colour_hex,
    size: row.size,
    fit: row.fit,
    priceBdt: row.price_bdt,
    stock: row.stock,
    isDefault: row.is_default,
  };
}

export function mapImage(row: RawImageRow): ProductImage {
  return {
    id: row.id,
    productId: row.product_id,
    url: row.url,
    altText: row.alt_text,
    colourTag: row.colour_tag,
    sortOrder: row.sort_order,
  };
}

export function mapProduct(row: RawProductRow): Product {
  const cat = Array.isArray(row.categories) ? row.categories[0] : row.categories;
  const variants = (row.product_variants ?? []).map(mapVariant);
  const images = (row.product_images ?? [])
    .map(mapImage)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    id: row.id,
    slug: row.slug,
    categoryId: row.category_id,
    categoryName: cat?.name ?? 'Wearable Period Care',
    categorySlug: cat?.slug ?? 'wearable-period-care',
    name: row.name,
    subtitle: row.subtitle,
    description: row.description,
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
    whatsIncluded: Array.isArray(row.whats_included)
      ? (row.whats_included as string[])
      : [],
    materialsNote: row.materials_note,
    careNote: row.care_note,
    isFeatured: row.is_featured,
    priceIsPlaceholder: row.price_is_placeholder,
    variants,
    images,
  };
}

export async function getOrCreateUserCartId(
  supabase: SupabaseClient,
  userId: string
): Promise<string> {
  const { data: existing, error: fetchError } = await supabase
    .from('carts')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (fetchError) {
    throw new Error(fetchError.message);
  }
  if (existing?.id) {
    return existing.id;
  }

  const { data: created, error: createError } = await supabase
    .from('carts')
    .insert({ user_id: userId })
    .select('id')
    .single();

  if (createError || !created) {
    throw new Error(createError?.message ?? 'Could not initialize cart');
  }
  return created.id;
}

export async function buildCartSummary(
  supabase: SupabaseClient,
  cartId: string
): Promise<CartSummary> {
  const { data: rawItems, error } = await supabase
    .from('cart_items')
    .select(
      `
      id,
      cart_id,
      product_id,
      variant_id,
      quantity,
      products (
        id,
        slug,
        name,
        product_images ( url, alt_text, colour_tag, sort_order )
      ),
      product_variants (
        id,
        colour,
        colour_hex,
        size,
        fit,
        price_bdt,
        stock
      )
    `
    )
    .eq('cart_id', cartId)
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const items: CartItem[] = (rawItems ?? []).map((row: Record<string, unknown>) => {
    const product = (Array.isArray(row.products) ? row.products[0] : row.products) as {
      id: string;
      slug: string;
      name: string;
      product_images?: { url: string; alt_text: string; colour_tag: string | null; sort_order: number }[];
    } | null;

    const variant = (
      Array.isArray(row.product_variants)
        ? row.product_variants[0]
        : row.product_variants
    ) as {
      id: string;
      colour: string;
      colour_hex: string;
      size: string;
      fit: ProductFit;
      price_bdt: number;
      stock: number;
    } | null;

    const unitPrice = variant?.price_bdt ?? 0;
    const qty = Number(row.quantity ?? 1);
    const images = [...(product?.product_images ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    );
    const matchedImage =
      images.find((img) => img.colour_tag === variant?.colour) ?? images[0];

    return {
      id: String(row.id),
      cartId: String(row.cart_id),
      productId: String(row.product_id),
      variantId: String(row.variant_id),
      productSlug: product?.slug ?? '',
      productName: product?.name ?? 'ComfortCare Item',
      colour: variant?.colour ?? '',
      colourHex: variant?.colour_hex ?? '#C8A9E8',
      size: variant?.size ?? '',
      fit: variant?.fit ?? 'Regular',
      unitPriceBdt: unitPrice,
      quantity: qty,
      lineTotalBdt: unitPrice * qty,
      stockAvailable: variant?.stock ?? 0,
      imageUrl: matchedImage?.url ?? '/src/assets/images/hero_comfortcare_kit_1795776532729.jpg',
      imageAlt: matchedImage?.alt_text ?? product?.name ?? 'ComfortCare item',
    };
  });

  const subtotalBdt = items.reduce((sum, item) => sum + item.lineTotalBdt, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const deliveryChargeBdt = calculateDeliveryChargeBdt(subtotalBdt);

  return {
    id: cartId,
    items,
    itemCount,
    subtotalBdt,
    deliveryChargeBdt,
    freeDeliveryThresholdBdt: FREE_DELIVERY_THRESHOLD_BDT,
    totalBdt: subtotalBdt + deliveryChargeBdt,
  };
}
