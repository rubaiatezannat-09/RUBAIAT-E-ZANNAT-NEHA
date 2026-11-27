import type { VercelRequest, VercelResponse } from '@vercel/node';
import { mapCategory } from './_lib/catalog.js';
import { methodNotAllowed, sendError, sendSuccess } from './_lib/http.js';
import { getSupabaseAdmin } from './_lib/supabase.js';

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

  const { data, error } = await supabase
    .from('categories')
    .select('id, slug, name, description, sort_order')
    .order('sort_order', { ascending: true });

  if (error) {
    return sendError(res, 500, 'CATEGORIES_FETCH_FAILED', error.message);
  }

  return sendSuccess(res, (data ?? []).map(mapCategory));
}
