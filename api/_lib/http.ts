import type { VercelRequest, VercelResponse } from '@vercel/node';

export function sendSuccess<T>(res: VercelResponse, data: T, status = 200) {
  res.status(status).json({ data });
}

export function sendError(
  res: VercelResponse,
  status: number,
  code: string,
  message: string
) {
  res.status(status).json({ error: { code, message } });
}

export function methodNotAllowed(res: VercelResponse, allowed: string[]) {
  res.setHeader('Allow', allowed.join(', '));
  return sendError(
    res,
    405,
    'METHOD_NOT_ALLOWED',
    `Only ${allowed.join(', ')} requests are accepted on this endpoint.`
  );
}

export function parseJsonBody(req: VercelRequest): unknown {
  if (req.body === undefined || req.body === null) {
    return {};
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return req.body;
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

/**
 * Lightweight in-memory rate guard for public submission endpoints (/api/contact, /api/newsletter).
 */
export function checkRateLimit(
  req: VercelRequest,
  keyPrefix: string,
  limit = 6,
  windowMs = 60_000
): boolean {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = Array.isArray(forwarded)
    ? forwarded[0]
    : (forwarded?.split(',')[0] ?? req.socket?.remoteAddress ?? 'unknown');

  const key = `${keyPrefix}:${ip.trim()}`;
  const now = Date.now();
  const bucket = rateBuckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= limit) {
    return false;
  }

  bucket.count += 1;
  return true;
}

export function getQueryString(
  value: string | string[] | undefined
): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}
