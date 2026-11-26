'use client';

import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { COUNTRY_CODES, FORM_SPACE_OPTIONS, LOCATIONS, SERVICES, SITE } from '@/data/site';
import { sx } from '@/lib/sx';
import { isEmail, isPhone } from '@/lib/validation';

type Intent = 'enquiry' | 'tour';
type Status = 'idle' | 'sending' | 'done' | 'failed' | 'offline' | 'limited';
type Field = 'first' | 'email' | 'phone';

interface Values {
  intent: Intent;
  first: string; last: string; email: string; code: string; phone: string;
  location: string; type: string; message: string;
  /** Honeypot: real visitors never see or fill this. */
  website: string;
}

const LINE = 'rgba(25,81,94,.4)';
const BAD = '#F3385F';
const LABEL = 'font-size:var(--bsm)';
const ERROR = 'font-size:var(--bsm);font-weight:500;color:#1B1117';
const input = (border: string, extra = '') => `height:48px;padding:0 16px;border-radius:10px;border:1px solid ${border};background:#fff;color:#1B1117;font-size:16px;${extra}`;
const SELECT = `height:48px;padding:0 12px;border-radius:10px;border:1px solid ${LINE};background:#fff;color:#1B1117;font-size:16px;width:100%;min-width:0`;

const NOTES: Partial<Record<Status, string>> = {
  failed: "We couldn't send your enquiry. Please try again or contact us directly.",
  offline: 'Online enquiries are not available right now, so nothing was sent. To reach Xavier now:',
  limited: 'Too many enquiries were sent from this connection. Please wait a few minutes or contact us directly.',
};

const validSlug = (value: string | undefined, list: readonly string[]) => (value && list.includes(value) ? value : '');
const LOCATION_SLUGS = LOCATIONS.map((l) => l.slug);
const TYPE_SLUGS = [...FORM_SPACE_OPTIONS.map((o) => o.value), ...SERVICES.map((s) => s.slug)];

interface EnquiryFormProps {
  /** Preselects "Request a tour". */
  intent?: string;
  /** Preselected location slug. */
  location?: string;
  /** Preselected space or service slug. */
  space?: string;
}

/**
 * Enquiry / tour request form. Validates on the client, then posts to /api/enquiry, which validates
 * again and delivers through the configured channel. A success message is shown only when the server
 * confirms delivery; if no delivery channel is configured the visitor is told nothing was sent.
 */
export function EnquiryForm({ intent, location, space }: EnquiryFormProps) {
  const fresh = (): Values => ({
    intent: intent === 'tour' ? 'tour' : 'enquiry',
    first: '', last: '', email: '', code: '+971', phone: '',
    location: validSlug(location, LOCATION_SLUGS), type: validSlug(space, TYPE_SLUGS), message: '', website: '',
  });
  const [v, setV] = useState<Values>(fresh);
  const [errors, setErrors] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const busy = useRef(false);

  const set = (key: keyof Values) => (e: { target: { value: string } }) => {
    const value = e.target.value;
    setV((s) => ({ ...s, [key]: value }));
    setErrors((s) => ({ ...s, [key]: false }));
    setStatus((s) => (s === 'sending' ? 'sending' : 'idle'));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy.current) return; // duplicate-submission guard
    const next = { first: !v.first.trim(), email: !isEmail(v.email), phone: !isPhone(v.phone) };
    if (next.first || next.email || next.phone) {
      setErrors(next);
      setStatus('idle');
      document.getElementById(next.first ? 'xf-first' : next.email ? 'xf-email' : 'xf-phone')?.focus();
      return;
    }
    busy.current = true;
    setErrors({});
    setStatus('sending');
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...v, page: window.location.pathname }),
      });
      if (res.ok) setStatus('done');
      else if (res.status === 503) setStatus('offline');
      else if (res.status === 429) setStatus('limited');
      else if (res.status === 422) {
        const data = (await res.json().catch(() => null)) as { fields?: Field[] } | null;
        const fields = data?.fields ?? [];
        setErrors({ first: fields.includes('first'), email: fields.includes('email'), phone: fields.includes('phone') });
        setStatus(fields.length ? 'idle' : 'failed');
      } else setStatus('failed');
    } catch {
      setStatus('failed');
    } finally {
      busy.current = false;
    }
  }

  const tour = v.intent === 'tour';
  const sending = status === 'sending';
  const note = NOTES[status];
  const toggle = (on: boolean) => `height:40px;border:0;border-radius:6px;background:${on ? '#19515E' : 'transparent'};color:${on ? '#fff' : '#19515E'};font-size:var(--bsm);font-weight:500;cursor:pointer;transition:background .3s,color .3s`;

  return (
    <div data-tone="white" style={sx('background:#fff;border:1px solid rgba(25,81,94,.16);border-radius:24px;padding:clamp(20px,4vw,32px);box-shadow:0 8px 24px 1px rgba(25,81,94,.08);color:#1B1117')}>
      {status === 'done' ? (
        <div role="status" style={sx('display:flex;flex-direction:column;gap:16px;padding:24px 0')}>
          <span style={sx('font-size:var(--cap);font-weight:500;color:#19515E')}>Enquiry sent</span>
          <p style={sx('margin:0;font-size:var(--h4);font-weight:400;line-height:1.2;letter-spacing:-0.02em')}>Thank you. Your enquiry has been received.</p>
          <button type="button" onClick={() => { setV(fresh()); setErrors({}); setStatus('idle'); }} className="hv-tint" style={sx('align-self:flex-start;height:41px;padding:0 12px;border-radius:10px;border:1px solid #19515E;background:transparent;color:#19515E;font-size:var(--btn);font-weight:500;cursor:pointer')}>Send another enquiry</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate aria-label={tour ? 'Request a tour' : 'Enquiry'} style={sx('display:flex;flex-direction:column;gap:24px')}>
          <div role="group" aria-label="Enquiry type" style={sx(`display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:10px;border:1px solid ${LINE}`)}>
            <button type="button" onClick={() => setV((s) => ({ ...s, intent: 'enquiry' }))} aria-pressed={!tour} style={sx(toggle(!tour))}>Enquire about an office</button>
            <button type="button" onClick={() => setV((s) => ({ ...s, intent: 'tour' }))} aria-pressed={tour} style={sx(toggle(tour))}>Request a tour</button>
          </div>
          <div style={sx('display:grid;grid-template-columns:var(--c2);gap:24px 16px')}>
            <div style={sx('display:flex;flex-direction:column;gap:8px;min-width:0')}>
              <label htmlFor="xf-first" style={sx(LABEL)}>First name *</label>
              <input id="xf-first" name="first" type="text" autoComplete="given-name" required maxLength={80} value={v.first} onChange={set('first')} aria-invalid={!!errors.first} aria-describedby={errors.first ? 'xf-first-err' : undefined} className="fc-field" style={sx(input(errors.first ? BAD : LINE, 'min-width:0;width:100%'))} />
              {errors.first ? <span id="xf-first-err" role="alert" style={sx(ERROR)}>Enter your first name.</span> : null}
            </div>
            <div style={sx('display:flex;flex-direction:column;gap:8px;min-width:0')}>
              <label htmlFor="xf-last" style={sx(LABEL)}>Last name</label>
              <input id="xf-last" name="last" type="text" autoComplete="family-name" maxLength={80} value={v.last} onChange={set('last')} className="fc-field" style={sx(input(LINE, 'min-width:0;width:100%'))} />
            </div>
          </div>
          <div style={sx('display:flex;flex-direction:column;gap:8px')}>
            <label htmlFor="xf-email" style={sx(LABEL)}>Email *</label>
            <input id="xf-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="name@company.com" value={v.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'xf-email-err' : undefined} className="fc-field" style={sx(input(errors.email ? BAD : LINE, 'width:100%'))} />
            {errors.email ? <span id="xf-email-err" role="alert" style={sx(ERROR)}>Enter a valid email address.</span> : null}
          </div>
          <div style={sx('display:flex;flex-direction:column;gap:8px')}>
            <label htmlFor="xf-phone" style={sx(LABEL)}>Phone *</label>
            <div style={sx('display:flex')}>
              <select aria-label="Country code" name="code" autoComplete="tel-country-code" value={v.code} onChange={set('code')} style={sx(`flex:none;width:92px;height:48px;padding:0 10px;border-radius:10px 0 0 10px;border:1px solid ${LINE};border-right:0;background:#fff;color:#1B1117;font-size:16px`)}>
                {COUNTRY_CODES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input id="xf-phone" name="phone" type="tel" autoComplete="tel-national" required maxLength={24} value={v.phone} onChange={set('phone')} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'xf-phone-err' : undefined} className="fc-field" style={sx(`flex:1;min-width:0;height:48px;padding:0 16px;border-radius:0 10px 10px 0;border:1px solid ${errors.phone ? BAD : LINE};background:#fff;color:#1B1117;font-size:16px`)} />
            </div>
            {errors.phone ? <span id="xf-phone-err" role="alert" style={sx(ERROR)}>Enter a phone number we can reach you on.</span> : null}
          </div>
          <div style={sx('display:grid;grid-template-columns:var(--c2);gap:24px 16px')}>
            <div style={sx('display:flex;flex-direction:column;gap:8px;min-width:0')}>
              <label htmlFor="xf-loc" style={sx(LABEL)}>Preferred location</label>
              <select id="xf-loc" name="location" value={v.location} onChange={set('location')} className="fc-field" style={sx(SELECT)}>
                <option value="">No preference</option>
                {LOCATIONS.map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}
              </select>
            </div>
            <div style={sx('display:flex;flex-direction:column;gap:8px;min-width:0')}>
              <label htmlFor="xf-type" style={sx(LABEL)}>Space or service</label>
              <select id="xf-type" name="type" value={v.type} onChange={set('type')} className="fc-field" style={sx(SELECT)}>
                <option value="">Not sure yet</option>
                <optgroup label="Workspaces">
                  {FORM_SPACE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </optgroup>
                <optgroup label="Business services">
                  {SERVICES.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
                </optgroup>
              </select>
            </div>
          </div>
          <div style={sx('display:flex;flex-direction:column;gap:8px')}>
            <label htmlFor="xf-msg" style={sx(LABEL)}>Message</label>
            <textarea id="xf-msg" name="message" maxLength={2000} value={v.message} onChange={set('message')} placeholder="Team size, move-in date or anything else we should know" className="fc-field" style={sx(`height:112px;padding:12px 16px;border-radius:10px;border:1px solid ${LINE};background:#fff;color:#1B1117;font-size:16px;resize:vertical;width:100%`)} />
          </div>
          <div className="hp-field" aria-hidden="true">
            <label htmlFor="xf-website">Website</label>
            <input id="xf-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => setV((s) => ({ ...s, website: e.target.value }))} />
          </div>
          {note ? (
            <p role="alert" style={sx(`margin:0;padding:12px 16px;border-radius:10px;border:1px solid ${status === 'failed' ? BAD : LINE};font-size:var(--bsm);line-height:1.4;color:#1B1117`)}>
              {note} <a href={`mailto:${SITE.email}`} style={sx('color:#19515E;text-decoration:underline')}>{SITE.email}</a> · <a href={SITE.phoneHref} style={sx('color:#19515E;text-decoration:underline')}>{SITE.phoneShort}</a>
            </p>
          ) : null}
          <button type="submit" disabled={sending} aria-busy={sending} className="ac-99" style={sx(`display:flex;align-items:center;justify-content:center;gap:10px;height:48px;border:0;border-radius:10px;background:#F3385F;color:var(--on-crimson);font-size:14px;font-weight:600;cursor:pointer;opacity:${sending ? 0.6 : 1}`)}>
            {sending ? <span aria-hidden="true" style={sx('width:14px;height:14px;border-radius:50%;border:1.5px solid currentColor;border-top-color:transparent;animation:xspin 1s linear infinite')} /> : null}
            {sending ? 'Sending' : tour ? 'Request a tour' : 'Send enquiry'}
          </button>
        </form>
      )}
    </div>
  );
}
