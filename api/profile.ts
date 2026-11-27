import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import {
  methodNotAllowed,
  parseJsonBody,
  sendError,
  sendSuccess,
} from './_lib/http.js';
import { requireAuthenticatedUser } from './_lib/supabase.js';

const updateProfileSchema = z.object({
  fullName: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  city: z.string().trim().max(80).optional(),
  address: z.string().trim().max(300).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'PATCH') {
    return methodNotAllowed(res, ['GET', 'PATCH']);
  }

  const auth = await requireAuthenticatedUser(req, res);
  if (!auth) return;

  const { user, supabase } = auth;

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, phone, city, address, is_guest, created_at, updated_at')
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      return sendError(res, 500, 'PROFILE_FETCH_FAILED', error.message);
    }

    if (!data) {
      const { data: inserted, error: insertErr } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          full_name: String(user.user_metadata?.full_name ?? ''),
          is_guest: Boolean(user.is_anonymous),
        })
        .select('id, full_name, phone, city, address, is_guest, created_at, updated_at')
        .single();

      if (insertErr || !inserted) {
        return sendError(
          res,
          500,
          'PROFILE_CREATE_FAILED',
          insertErr?.message ?? 'Unable to initialize profile.'
        );
      }

      return sendSuccess(res, {
        id: inserted.id,
        fullName: inserted.full_name,
        phone: inserted.phone,
        city: inserted.city,
        address: inserted.address,
        isGuest: inserted.is_guest,
        createdAt: inserted.created_at,
        updatedAt: inserted.updated_at,
      });
    }

    return sendSuccess(res, {
      id: data.id,
      fullName: data.full_name,
      phone: data.phone,
      city: data.city,
      address: data.address,
      isGuest: data.is_guest,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  }

  const body = parseJsonBody(req);
  if (body === null) {
    return sendError(res, 400, 'INVALID_JSON', 'Request body must be valid JSON.');
  }

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return sendError(
      res,
      400,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid profile data.'
    );
  }

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
    is_guest: Boolean(user.is_anonymous),
  };
  if (parsed.data.fullName !== undefined) updates.full_name = parsed.data.fullName;
  if (parsed.data.phone !== undefined) updates.phone = parsed.data.phone;
  if (parsed.data.city !== undefined) updates.city = parsed.data.city;
  if (parsed.data.address !== undefined) updates.address = parsed.data.address;

  const { data, error } = await supabase
    .from('profiles')
    .upsert({ id: user.id, ...updates }, { onConflict: 'id' })
    .select('id, full_name, phone, city, address, is_guest, created_at, updated_at')
    .single();

  if (error || !data) {
    return sendError(
      res,
      500,
      'PROFILE_UPDATE_FAILED',
      error?.message ?? 'Could not update profile.'
    );
  }

  return sendSuccess(res, {
    id: data.id,
    fullName: data.full_name,
    phone: data.phone,
    city: data.city,
    address: data.address,
    isGuest: data.is_guest,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  });
}
