import 'server-only';
import { COUNTRY_CODES, FORM_SPACE_OPTIONS, LOCATIONS, SERVICES } from '@/data/site';
import { clean, isEmail, isPhone } from '@/lib/validation';

export interface Enquiry {
  intent: 'enquiry' | 'tour';
  first: string; last: string; email: string; code: string; phone: string;
  location: string; type: string; message: string; page: string;
}

const LOCATION_LABELS = new Map(LOCATIONS.map((l) => [l.slug, l.name]));
const TYPE_LABELS = new Map<string, string>([...FORM_SPACE_OPTIONS.map((o) => [o.value, o.label] as const), ...SERVICES.map((s) => [s.slug, s.name] as const)]);

/** Validates and normalises an untrusted request body. Returns the invalid field names on failure. */
export function parseEnquiry(body: unknown): { ok: true; enquiry: Enquiry } | { ok: false; fields: string[] } {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const enquiry: Enquiry = {
    intent: b.intent === 'tour' ? 'tour' : 'enquiry',
    first: clean(b.first, 80),
    last: clean(b.last, 80),
    email: clean(b.email, 254),
    code: (COUNTRY_CODES as readonly string[]).includes(String(b.code)) ? String(b.code) : '+971',
    phone: clean(b.phone, 24),
    location: LOCATION_LABELS.has(String(b.location)) ? String(b.location) : '',
    type: TYPE_LABELS.has(String(b.type)) ? String(b.type) : '',
    message: clean(b.message, 2000),
    page: clean(b.page, 200),
  };
  const fields: string[] = [];
  if (!enquiry.first) fields.push('first');
  if (!isEmail(enquiry.email)) fields.push('email');
  if (!isPhone(enquiry.phone)) fields.push('phone');
  return fields.length ? { ok: false, fields } : { ok: true, enquiry };
}

function asText(e: Enquiry): string {
  return [
    `Type: ${e.intent === 'tour' ? 'Tour request' : 'Office enquiry'}`,
    `Name: ${[e.first, e.last].filter(Boolean).join(' ')}`,
    `Email: ${e.email}`,
    `Phone: ${e.code} ${e.phone}`,
    `Preferred location: ${LOCATION_LABELS.get(e.location) ?? 'No preference'}`,
    `Space or service: ${TYPE_LABELS.get(e.type) ?? 'Not sure yet'}`,
    `Sent from: ${e.page || 'website'}`,
    '',
    e.message || '(No message)',
  ].join('\n');
}

export type DeliveryResult = 'sent' | 'not_configured' | 'failed';

/**
 * Delivers an enquiry through every configured channel:
 *  - ENQUIRY_WEBHOOK_URL: JSON POST to a CRM / automation endpoint (optional ENQUIRY_WEBHOOK_SECRET bearer token).
 *  - RESEND_API_KEY + ENQUIRY_TO_EMAIL + ENQUIRY_FROM_EMAIL: email via the Resend HTTP API.
 * With nothing configured it reports `not_configured`, and the form tells the visitor nothing was sent.
 */
export async function deliverEnquiry(e: Enquiry): Promise<DeliveryResult> {
  const { ENQUIRY_WEBHOOK_URL, ENQUIRY_WEBHOOK_SECRET, RESEND_API_KEY, ENQUIRY_TO_EMAIL, ENQUIRY_FROM_EMAIL } = process.env;
  const jobs: Array<Promise<Response>> = [];

  if (ENQUIRY_WEBHOOK_URL) {
    jobs.push(fetch(ENQUIRY_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(ENQUIRY_WEBHOOK_SECRET ? { Authorization: `Bearer ${ENQUIRY_WEBHOOK_SECRET}` } : {}) },
      body: JSON.stringify({ ...e, locationLabel: LOCATION_LABELS.get(e.location) ?? '', typeLabel: TYPE_LABELS.get(e.type) ?? '', receivedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(10_000),
    }));
  }
  if (RESEND_API_KEY && ENQUIRY_TO_EMAIL && ENQUIRY_FROM_EMAIL) {
    jobs.push(fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({
        from: ENQUIRY_FROM_EMAIL,
        to: ENQUIRY_TO_EMAIL.split(',').map((s) => s.trim()).filter(Boolean),
        reply_to: e.email,
        subject: `${e.intent === 'tour' ? 'Tour request' : 'Website enquiry'} from ${[e.first, e.last].filter(Boolean).join(' ')}`,
        text: asText(e),
      }),
      signal: AbortSignal.timeout(10_000),
    }));
  }
  if (!jobs.length) return 'not_configured';

  const results = await Promise.allSettled(jobs);
  const delivered = results.some((r) => r.status === 'fulfilled' && r.value.ok);
  if (!delivered) console.error('[enquiry] delivery failed', results.map((r) => (r.status === 'fulfilled' ? r.value.status : String(r.reason))));
  return delivered ? 'sent' : 'failed';
}

export async function deliverNewsletter(email: string): Promise<DeliveryResult> {
  const { NEWSLETTER_WEBHOOK_URL, NEWSLETTER_WEBHOOK_SECRET } = process.env;
  if (!NEWSLETTER_WEBHOOK_URL) return 'not_configured';
  try {
    const res = await fetch(NEWSLETTER_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(NEWSLETTER_WEBHOOK_SECRET ? { Authorization: `Bearer ${NEWSLETTER_WEBHOOK_SECRET}` } : {}) },
      body: JSON.stringify({ email, subscribedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok ? 'sent' : 'failed';
  } catch (err) {
    console.error('[newsletter] delivery failed', err);
    return 'failed';
  }
}
