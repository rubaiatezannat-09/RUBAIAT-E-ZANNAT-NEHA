import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { buildCartSummary, getOrCreateUserCartId } from '../../_lib/catalog.js';
import {
  getQueryString,
  methodNotAllowed,
  parseJsonBody,
  sendError,
  sendSuccess,
} from '../../_lib/http.js';
import { requireAuthenticatedUser } from '../../_lib/supabase.js';

const itemIdSchema = z.string().uuid('Invalid cart item ID.');
const patchSchema = z.object({
  quantity: z.number().int().min(1).max(20),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'PATCH' && req.method !== 'DELETE') {
    return methodNotAllowed(res, ['PATCH', 'DELETE']);
  }

  const auth = await requireAuthenticatedUser(req, res);
  if (!auth) return;

  const parsedId = itemIdSchema.safeParse(getQueryString(req.query.id));
  if (!parsedId.success) {
    return sendError(res, 400, 'INVALID_ID', 'Cart item ID is invalid.');
  }

  const { supabase, user } = auth;

  try {
    const cartId = await getOrCreateUserCartId(supabase, user.id);

    const { data: existingItem, error: itemErr } = await supabase
      .from('cart_items')
      .select('id, variant_id, product_variants(stock)')
      .eq('id', parsedId.data)
      .eq('cart_id', cartId)
      .maybeSingle();

    if (itemErr) {
      return sendError(res, 500, 'CART_ITEM_LOOKUP_FAILED', itemErr.message);
    }

    if (!existingItem) {
      return sendError(
        res,
        404,
        'CART_ITEM_NOT_FOUND',
        'Cart item was not found for your account.'
      );
    }

    if (req.method === 'DELETE') {
      const { error: deleteErr } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', parsedId.data)
        .eq('cart_id', cartId);

      if (deleteErr) {
        return sendError(res, 500, 'CART_DELETE_FAILED', deleteErr.message);
      }

      const summary = await buildCartSummary(supabase, cartId);
      return sendSuccess(res, summary);
    }

    const body = parseJsonBody(req);
    if (body === null) {
      return sendError(res, 400, 'INVALID_JSON', 'Request body must be valid JSON.');
    }

    const parsedPatch = patchSchema.safeParse(body);
    if (!parsedPatch.success) {
      return sendError(
        res,
        400,
        'VALIDATION_ERROR',
        parsedPatch.error.issues[0]?.message ?? 'Invalid quantity.'
      );
    }

    const variantInfo = Array.isArray(existingItem.product_variants)
      ? existingItem.product_variants[0]
      : existingItem.product_variants;
    const stock = Number((variantInfo as { stock?: number } | null)?.stock ?? 0);

    if (parsedPatch.data.quantity > stock) {
      return sendError(
        res,
        409,
        'OUT_OF_STOCK',
        `Only ${stock} available in stock for this option.`
      );
    }

    const { error: updateErr } = await supabase
      .from('cart_items')
      .update({
        quantity: parsedPatch.data.quantity,
        updated_at: new Date().toISOString(),
      })
      .eq('id', parsedId.data)
      .eq('cart_id', cartId);

    if (updateErr) {
      return sendError(res, 500, 'CART_UPDATE_FAILED', updateErr.message);
    }

    const summary = await buildCartSummary(supabase, cartId);
    return sendSuccess(res, summary);
  } catch (err) {
    return sendError(
      res,
      500,
      'CART_ERROR',
      err instanceof Error ? err.message : 'Unable to update cart item.'
    );
  }
}
