import { deliverNewsletter } from '@/lib/enquiry';
import { clientKey, json, rateLimited, readJson, sameOrigin } from '@/lib/guard';
import { clean, isEmail } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST /api/newsletter — same status contract as /api/enquiry. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: 'bad_request' }, 400);
  const body = (await readJson(req, 2000)) as { email?: unknown; company?: unknown } | null;
  if (!body || typeof body !== 'object') return json({ error: 'bad_request' }, 400);
  if (typeof body.company === 'string' && body.company.trim()) return json({ error: 'bad_request' }, 400);
  if (rateLimited(`newsletter:${clientKey(req)}`)) return json({ error: 'rate_limited' }, 429);

  const email = clean(body.email, 254);
  if (!isEmail(email)) return json({ error: 'invalid', fields: ['email'] }, 422);

  const result = await deliverNewsletter(email);
  if (result === 'sent') return json({ ok: true }, 200);
  if (result === 'not_configured') return json({ error: 'not_configured' }, 503);
  return json({ error: 'delivery_failed' }, 502);
}
