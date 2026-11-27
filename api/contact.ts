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

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  topic: z.string().trim().min(2, 'Please choose a topic.').max(100),
  message: z
    .string()
    .trim()
    .min(10, 'Please write a short message (at least 10 characters).')
    .max(2000),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return methodNotAllowed(res, ['POST']);
  }

  if (!checkRateLimit(req, 'contact', 5, 60_000)) {
    return sendError(
      res,
      429,
      'RATE_LIMITED',
      'Too many messages sent in a short time. Please wait a minute and try again.'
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

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Please check your contact form fields.'
    );
  }

  // Optional user attribution if caller sent a valid bearer token
  let userId: string | null = null;
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      const { data: userRes } = await supabase.auth.getUser(token);
      userId = userRes.user?.id ?? null;
    }
  }

  const { data, error } = await supabase
    .from('contact_messages')
    .insert({
      name: parsed.data.name,
      email: parsed.data.email,
      topic: parsed.data.topic,
      message: parsed.data.message,
      user_id: userId,
    })
    .select('id, created_at')
    .single();

  if (error || !data) {
    return sendError(
      res,
      500,
      'CONTACT_SAVE_FAILED',
      error?.message ?? 'Could not save your message.'
    );
  }

  return sendSuccess(
    res,
    {
      id: data.id,
      createdAt: data.created_at,
      message: 'Thank you for contacting ComfortCare. Your message has been received.',
    },
    201
  );
}
