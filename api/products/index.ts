import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { mapProduct } from '../_lib/catalog.js';
import {
  getQueryString,
  methodNotAllowed,
  sendError,
  sendSuccess,
} from '../_lib/http.js';
import { getSupabaseAdmin } from '../_lib/supabase.js';

const querySchema = z.object({
  search: z.string().trim().max(120).optional(),
  category: z.string().trim().max(60).optional(),
  colour: z.string().trim().max(60).optional(),
  size: z.string().trim().max(60).optional(),
  fit: z.string().trim().max(40).optional(),
  feature: z.string().trim().max(80).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  sort: z.enum(['featured', 'price_asc', 'price_desc', 'name_asc']).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return methodNotAllowed(res, ['GET']);
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return sendError(
      res,
      503,
      'DATABASE_NOT_CONFIGURED',
      'Supabase server credentials are not configured.'
    );
  }

  const parsed = querySchema.safeParse({
    search: getQueryString(req.query.search),
    category: getQueryString(req.query.category),
    colour: getQueryString(req.query.colour),
    size: getQueryString(req.query.size),
    fit: getQueryString(req.query.fit),
    feature: getQueryString(req.query.feature),
    minPrice: getQueryString(req.query.minPrice),
    maxPrice: getQueryString(req.query.maxPrice),
    sort: getQueryString(req.query.sort),
  });

  if (!parsed.success) {
    return sendError(
      res,
      400,
      'INVALID_QUERY',
      parsed.error.issues[0]?.message ?? 'Invalid filter parameters.'
    );
  }

  const { data, error } = await supabase
    .from('products')
    .select(
      `
      id,
      category_id,
      slug,
      name,
      subtitle,
      description,
      features,
      whats_included,
      materials_note,
      care_note,
      is_featured,
      price_is_placeholder,
      categories ( name, slug ),
      product_variants (
        id, product_id, sku, colour, colour_hex, size, fit, price_bdt, stock, is_default
      ),
      product_images (
        id, product_id, url, alt_text, colour_tag, sort_order
      )
    `
    )
    .eq('is_active', true);

  if (error) {
    return sendError(res, 500, 'PRODUCTS_FETCH_FAILED', error.message);
  }

  let products = (data ?? []).map((row) => mapProduct(row as never));
  const q = parsed.data;

  if (q.category && q.category !== 'all') {
    products = products.filter((p) => p.categorySlug === q.category);
  }

  if (q.search) {
    const term = q.search.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.subtitle.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.categoryName.toLowerCase().includes(term)
    );
  }

  if (q.feature && q.feature !== 'All') {
    products = products.filter((p) =>
      p.features.some((f) => f.toLowerCase() === q.feature!.toLowerCase())
    );
  }

  if (
    (q.colour && q.colour !== 'All') ||
    (q.size && q.size !== 'All') ||
    (q.fit && q.fit !== 'All') ||
    q.minPrice !== undefined ||
    q.maxPrice !== undefined
  ) {
    products = products.filter((p) =>
      p.variants.some((v) => {
        if (q.colour && q.colour !== 'All' && v.colour !== q.colour) return false;
        if (q.size && q.size !== 'All' && v.size !== q.size) return false;
        if (q.fit && q.fit !== 'All' && v.fit !== q.fit) return false;
        if (q.minPrice !== undefined && v.priceBdt < q.minPrice) return false;
        if (q.maxPrice !== undefined && v.priceBdt > q.maxPrice) return false;
        return true;
      })
    );
  }

  const minVariantPrice = (p: (typeof products)[number]) =>
    p.variants.length > 0 ? Math.min(...p.variants.map((v) => v.priceBdt)) : 0;

  switch (q.sort) {
    case 'price_asc':
      products.sort((a, b) => minVariantPrice(a) - minVariantPrice(b));
      break;
    case 'price_desc':
      products.sort((a, b) => minVariantPrice(b) - minVariantPrice(a));
      break;
    case 'name_asc':
      products.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'featured':
    default:
      products.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
      break;
  }

  return sendSuccess(res, products);
}
