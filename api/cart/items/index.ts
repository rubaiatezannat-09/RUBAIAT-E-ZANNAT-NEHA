import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { buildCartSummary, getOrCreateUserCartId } from '../../_lib/catalog.js';
import {
  methodNotAllowed,
  parseJsonBody,
  sendError,
  sendSuccess,
} from '../../_lib/http.js';
import { requireAuthenticatedUser } from '../../_lib/supabase.js';

const addCartItemSchema = z.object({
  variantId: z.string().uuid('A valid product variant must be selected.'),
  quantity: z.number().int().min(1).max(20),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return methodNotAllowed(res, ['POST']);
  }

  const auth = await requireAuthenticatedUser(req, res);
  if (!auth) return;

  const body = parseJsonBody(req);
  if (body === null) {
    return sendError(res, 400, 'INVALID_JSON', 'Request body must be valid JSON.');
  }

  const parsed = addCartItemSchema.safeParse(body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid cart item payload.'
    );
  }

  const { supabase, user } = auth;
  const { variantId, quantity } = parsed.data;

  // Validate variant existence, active product, and stock strictly from database
  const { data: variant, error: variantError } = await supabase
    .from('product_variants')
    .select('id, product_id, stock, products!inner(is_active)')
    .eq('id', variantId)
    .maybeSingle();

  if (variantError) {
    return sendError(res, 500, 'VARIANT_LOOKUP_FAILED', variantError.message);
  }

  if (!variant) {
    return sendError(res, 404, 'VARIANT_NOT_FOUND', 'Selected option does not exist.');
  }

  if (variant.stock < quantity) {
    return sendError(
      res,
      409,
      'OUT_OF_STOCK',
      `Only ${variant.stock} left in stock for this option.`
    );
  }

  try {
    const cartId = await getOrCreateUserCartId(supabase, user.id);

    const { data: existingItem, error: existingError } = await supabase
      .from('cart_items')
      .select('id, quantity')
      .eq('cart_id', cartId)
      .eq('variant_id', variantId)
      .maybeSingle();

    if (existingError) {
      return sendError(res, 500, 'CART_LOOKUP_FAILED', existingError.message);
    }

    const nextQuantity = Math.min(20, (existingItem?.quantity ?? 0) + quantity);
    if (nextQuantity > variant.stock) {
      return sendError(
        res,
        409,
        'STOCK_LIMIT_EXCEEDED',
        `Only ${variant.stock} available in stock.`
      );
    }

    if (existingItem) {
      const { error: updateErr } = await supabase
        .from('cart_items')
        .update({ quantity: nextQuantity, updated_at: new Date().toISOString() })
        .eq('id', existingItem.id)
        .eq('cart_id', cartId);

      if (updateErr) {
        return sendError(res, 500, 'CART_UPDATE_FAILED', updateErr.message);
      }
    } else {
      const { error: insertErr } = await supabase.from('cart_items').insert({
        cart_id: cartId,
        product_id: variant.product_id,
        variant_id: variant.id,
        quantity,
      });

      if (insertErr) {
        return sendError(res, 500, 'CART_INSERT_FAILED', insertErr.message);
      }
    }

    const summary = await buildCartSummary(supabase, cartId);
    return sendSuccess(res, summary, 201);
  } catch (err) {
    return sendError(
      res,
      500,
      'CART_ERROR',
      err instanceof Error ? err.message : 'Unable to add item to cart.'
    );
  }
}
