import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Configure allowed origins via env var (comma-separated) and include
// NEXT_PUBLIC_API_BASE_URL if present. If the final list is empty, allow all.
const originsSet = new Set<string>();
const rawAllowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
rawAllowed.forEach((o) => originsSet.add(o));

// If the frontend exposes its base URL in NEXT_PUBLIC_API_BASE_URL, add its origin.
const nextPublic = process.env.NEXT_PUBLIC_API_BASE_URL;
if (nextPublic) {
  try {
    originsSet.add(new URL(nextPublic).origin);
  } catch {
    originsSet.add(nextPublic);
  }
}

const allowedOrigins = Array.from(originsSet);
const allowAll = allowedOrigins.length === 0;

const corsOptions: Record<string, string> = {
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
};

export function proxy(request: NextRequest) {
  const origin = request.headers.get('origin') ?? '';
  const isAllowedOrigin = allowAll || allowedOrigins.includes(origin);
  const isPreflight = request.method === 'OPTIONS';

  if (isPreflight) {
    const preflightHeaders: Record<string, string> = {
      ...(isAllowedOrigin && { 'Access-Control-Allow-Origin': origin || '*' }),
      ...corsOptions,
    };

    if (isAllowedOrigin && origin) {
      preflightHeaders['Access-Control-Allow-Credentials'] = 'true';
    }

    return NextResponse.json({}, { status: 204, headers: preflightHeaders });
  }

  const response = NextResponse.next();

  if (isAllowedOrigin) {
    response.headers.set('Access-Control-Allow-Origin', origin || '*');
    if (origin) response.headers.set('Access-Control-Allow-Credentials', 'true');
  }

  Object.entries(corsOptions).forEach(([key, val]) => {
    response.headers.set(key, val);
  });

  return response;
}

export const config = {
  matcher: '/api/:path*',
};
