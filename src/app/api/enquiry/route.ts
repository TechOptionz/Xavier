import { deliverEnquiry, parseEnquiry } from '@/lib/enquiry';
import { clientKey, json, rateLimited, readJson, sameOrigin } from '@/lib/guard';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/enquiry
 *  200 { ok: true }                      delivered through at least one configured channel
 *  400 { error: 'bad_request' }          malformed body, cross-site request or honeypot hit
 *  422 { error: 'invalid', fields: [] }  validation failed
 *  429 { error: 'rate_limited' }
 *  502 { error: 'delivery_failed' }      a channel is configured but did not accept the enquiry
 *  503 { error: 'not_configured' }       no delivery channel is configured (see .env.example)
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: 'bad_request' }, 400);
  const body = await readJson(req);
  if (!body || typeof body !== 'object') return json({ error: 'bad_request' }, 400);
  if (typeof (body as { website?: unknown }).website === 'string' && (body as { website: string }).website.trim()) return json({ error: 'bad_request' }, 400);
  if (rateLimited(`enquiry:${clientKey(req)}`)) return json({ error: 'rate_limited' }, 429);

  const parsed = parseEnquiry(body);
  if (!parsed.ok) return json({ error: 'invalid', fields: parsed.fields }, 422);

  const result = await deliverEnquiry(parsed.enquiry);
  if (result === 'sent') return json({ ok: true }, 200);
  if (result === 'not_configured') return json({ error: 'not_configured' }, 503);
  return json({ error: 'delivery_failed' }, 502);
}
