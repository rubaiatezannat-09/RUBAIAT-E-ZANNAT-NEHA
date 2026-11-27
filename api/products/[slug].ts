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

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9-]+$/i, 'Invalid product slug.');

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

  const parsedSlug = slugSchema.safeParse(getQueryString(req.query.slug));
  if (!parsedSlug.success) {
    return sendError(res, 400, 'INVALID_SLUG', 'Product slug is invalid.');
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
    .eq('slug', parsedSlug.data)
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    return sendError(res, 500, 'PRODUCT_FETCH_FAILED', error.message);
  }

  if (!data) {
    return sendError(res, 404, 'PRODUCT_NOT_FOUND', 'Product could not be found.');
  }

  return sendSuccess(res, mapProduct(data as never));
}
