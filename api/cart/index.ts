import type { VercelRequest, VercelResponse } from '@vercel/node';
import { buildCartSummary, getOrCreateUserCartId } from '../_lib/catalog.js';
import { methodNotAllowed, sendError, sendSuccess } from '../_lib/http.js';
import { requireAuthenticatedUser } from '../_lib/supabase.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return methodNotAllowed(res, ['GET']);
  }

  const auth = await requireAuthenticatedUser(req, res);
  if (!auth) return;

  try {
    const cartId = await getOrCreateUserCartId(auth.supabase, auth.user.id);
    const summary = await buildCartSummary(auth.supabase, cartId);
    return sendSuccess(res, summary);
  } catch (err) {
    return sendError(
      res,
      500,
      'CART_FETCH_FAILED',
      err instanceof Error ? err.message : 'Unable to load shopping cart.'
    );
  }
}
