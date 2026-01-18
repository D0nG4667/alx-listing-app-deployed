import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * Simple CORS helper for Next.js API routes.
 * - Sets permissive CORS headers by default (use ALLOWED_ORIGIN env to restrict).
 * - Handles OPTIONS preflight requests and ends the response.
 *
 * Returns `true` when the request was an OPTIONS preflight and the response has
 * been sent (caller should return immediately).
 */
export function handleCors(
  req: NextApiRequest,
  res: NextApiResponse,
  allowedMethods = 'GET,POST,PUT,PATCH,DELETE,OPTIONS'
): boolean {
  const origin = process.env.ALLOWED_ORIGIN || '*';

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', allowedMethods);
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Requested-With'
  );
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') {
    // Preflight request - respond with no content
    res.status(204).end();
    return true;
  }

  return false;
}
