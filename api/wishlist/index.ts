import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { mapProduct } from '../_lib/catalog.js';
import {
  methodNotAllowed,
  parseJsonBody,
  sendError,
  sendSuccess,
} from '../_lib/http.js';
import { requireAuthenticatedUser } from '../_lib/supabase.js';

const addWishlistSchema = z.object({
  productId: z.string().uuid('A valid product ID is required.'),
});

async function fetchUserWishlist(
  supabase: NonNullable<Awaited<ReturnType<typeof requireAuthenticatedUser>>>['supabase'],
  userId: string
) {
  const { data, error } = await supabase
    .from('wishlists')
    .select(
      `
      id,
      product_id,
      created_at,
      products (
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
      )
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? [])
    .filter((row: Record<string, unknown>) => Boolean(row.products))
    .map((row: Record<string, unknown>) => {
      const productRow = Array.isArray(row.products) ? row.products[0] : row.products;
      return {
        id: String(row.id),
        productId: String(row.product_id),
        createdAt: String(row.created_at),
        product: mapProduct(productRow as never),
      };
    });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return methodNotAllowed(res, ['GET', 'POST']);
  }

  const auth = await requireAuthenticatedUser(req, res);
  if (!auth) return;

  const { supabase, user } = auth;

  if (req.method === 'GET') {
    try {
      const items = await fetchUserWishlist(supabase, user.id);
      return sendSuccess(res, items);
    } catch (err) {
      return sendError(
        res,
        500,
        'WISHLIST_FETCH_FAILED',
        err instanceof Error ? err.message : 'Unable to load wishlist.'
      );
    }
  }

  const body = parseJsonBody(req);
  if (body === null) {
    return sendError(res, 400, 'INVALID_JSON', 'Request body must be valid JSON.');
  }

  const parsed = addWishlistSchema.safeParse(body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid wishlist payload.'
    );
  }

  const { data: productExists, error: productErr } = await supabase
    .from('products')
    .select('id')
    .eq('id', parsed.data.productId)
    .eq('is_active', true)
    .maybeSingle();

  if (productErr) {
    return sendError(res, 500, 'PRODUCT_LOOKUP_FAILED', productErr.message);
  }
  if (!productExists) {
    return sendError(res, 404, 'PRODUCT_NOT_FOUND', 'Product was not found.');
  }

  const { error: upsertErr } = await supabase.from('wishlists').upsert(
    {
      user_id: user.id,
      product_id: parsed.data.productId,
    },
    { onConflict: 'user_id,product_id' }
  );

  if (upsertErr) {
    return sendError(res, 500, 'WISHLIST_SAVE_FAILED', upsertErr.message);
  }

  try {
    const items = await fetchUserWishlist(supabase, user.id);
    return sendSuccess(res, items, 201);
  } catch (err) {
    return sendError(
      res,
      500,
      'WISHLIST_FETCH_FAILED',
      err instanceof Error ? err.message : 'Saved item, but could not refresh list.'
    );
  }
}
