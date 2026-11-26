import 'server-only';

// Basic abuse protection for the public form endpoints: same-origin check, a honeypot field and a
// small in-memory rate limit. The limiter is per server instance; put a shared limiter (or a
// CAPTCHA / WAF rule) in front if the site is deployed across several instances.

const hits = new Map<string, number[]>();

/** Requests allowed per client per ten minutes. Override with ENQUIRY_RATE_LIMIT. */
const DEFAULT_LIMIT = Number(process.env.ENQUIRY_RATE_LIMIT) || 5;

export function rateLimited(key: string, limit = DEFAULT_LIMIT, windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  }
  return recent.length > limit;
}

export function clientKey(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'local';
}

/** Browsers send Origin on cross-site POSTs; reject any that does not match this host. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try {
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function readJson(req: Request, maxBytes = 16_000): Promise<unknown | null> {
  try {
    const text = await req.text();
    if (text.length > maxBytes) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const json = (data: object, status: number) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
