import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import {
  getQueryString,
  methodNotAllowed,
  sendError,
  sendSuccess,
} from '../_lib/http.js';
import { requireAuthenticatedUser } from '../_lib/supabase.js';

const productIdSchema = z.string().uuid('Invalid product ID.');

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'DELETE') {
    return methodNotAllowed(res, ['DELETE']);
  }

  const auth = await requireAuthenticatedUser(req, res);
  if (!auth) return;

  const parsedId = productIdSchema.safeParse(getQueryString(req.query.productId));
  if (!parsedId.success) {
    return sendError(res, 400, 'INVALID_PRODUCT_ID', 'Product ID is invalid.');
  }

  const { error } = await auth.supabase
    .from('wishlists')
    .delete()
    .eq('user_id', auth.user.id)
    .eq('product_id', parsedId.data);

  if (error) {
    return sendError(res, 500, 'WISHLIST_DELETE_FAILED', error.message);
  }

  return sendSuccess(res, { removedProductId: parsedId.data });
}
