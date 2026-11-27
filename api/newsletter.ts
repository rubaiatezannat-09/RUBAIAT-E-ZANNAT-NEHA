import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import {
  checkRateLimit,
  methodNotAllowed,
  parseJsonBody,
  sendError,
  sendSuccess,
} from './_lib/http.js';
import { getSupabaseAdmin } from './_lib/supabase.js';

const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(160),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return methodNotAllowed(res, ['POST']);
  }

  if (!checkRateLimit(req, 'newsletter', 6, 60_000)) {
    return sendError(
      res,
      429,
      'RATE_LIMITED',
      'Too many subscription requests. Please wait a minute and try again.'
    );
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

  const body = parseJsonBody(req);
  if (body === null) {
    return sendError(res, 400, 'INVALID_JSON', 'Request body must be valid JSON.');
  }

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Please enter a valid email address.'
    );
  }

  const normalizedEmail = parsed.data.email.toLowerCase();

  const { data, error } = await supabase
    .from('newsletter_subscribers')
    .upsert({ email: normalizedEmail }, { onConflict: 'email' })
    .select('id, email, created_at')
    .single();

  if (error || !data) {
    return sendError(
      res,
      500,
      'NEWSLETTER_SAVE_FAILED',
      error?.message ?? 'Could not subscribe at this moment.'
    );
  }

  return sendSuccess(
    res,
    {
      id: data.id,
      email: data.email,
      message: 'Subscribed to ComfortCare updates.',
    },
    201
  );
}
