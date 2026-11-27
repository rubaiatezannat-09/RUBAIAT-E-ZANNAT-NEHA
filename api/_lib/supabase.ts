import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sendError } from './http.js';

let cachedAdminClient: SupabaseClient | null = null;

export function isServerSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isServerSupabaseConfigured()) {
    return null;
  }
  if (!cachedAdminClient) {
    cachedAdminClient = createClient(
      process.env.SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );
  }
  return cachedAdminClient;
}

export async function requireAuthenticatedUser(
  req: VercelRequest,
  res: VercelResponse
): Promise<{ user: User; supabase: SupabaseClient } | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    sendError(
      res,
      503,
      'DATABASE_NOT_CONFIGURED',
      'Supabase server environment variables are not configured yet.'
    );
    return null;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendError(
      res,
      401,
      'UNAUTHORIZED',
      'Please sign in or continue as a guest to access this feature.'
    );
    return null;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    sendError(res, 401, 'UNAUTHORIZED', 'Authentication token is missing.');
    return null;
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    sendError(
      res,
      401,
      'INVALID_TOKEN',
      'Your session has expired or is invalid. Please sign in again.'
    );
    return null;
  }

  return { user: data.user, supabase };
}
