'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { isEmail } from '@/lib/validation';
import { sx } from '@/lib/sx';

type Status = 'idle' | 'sending';

const MESSAGES = {
  invalid: 'Enter a valid email address.',
  ok: 'Thank you. You are subscribed to updates from Xavier.',
  offline: 'Newsletter sign-up is not available yet, so no subscription was made.',
  failed: "We couldn't subscribe you just now. Please try again later.",
} as const;

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState(''); // honeypot
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (status === 'sending') return;
    if (!isEmail(email)) { setMessage(MESSAGES.invalid); return; }
    setStatus('sending');
    setMessage('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), company }),
      });
      if (res.ok) { setMessage(MESSAGES.ok); setEmail(''); }
      else if (res.status === 503) setMessage(MESSAGES.offline);
      else if (res.status === 422) setMessage(MESSAGES.invalid);
      else setMessage(MESSAGES.failed);
    } catch {
      setMessage(MESSAGES.failed);
    } finally {
      setStatus('idle');
    }
  }

  return (
    <form onSubmit={submit} noValidate style={sx('flex:0 1 380px;min-width:0;display:flex;flex-direction:column;gap:10px')}>
      <label htmlFor="x-news" style={sx('font-size:var(--bsm);font-weight:500;color:#1B1117')}>Get updates from Xavier.</label>
      <div style={sx('display:flex;gap:8px;flex-wrap:wrap')}>
        <input id="x-news" type="email" autoComplete="email" placeholder="Email address" value={email} onChange={(e) => { setEmail(e.target.value); setMessage(''); }} aria-describedby={message ? 'x-news-msg' : undefined} style={sx('flex:1 1 180px;min-width:0;height:48px;padding:0 16px;border-radius:10px;border:1px solid rgba(27,17,23,.3);background:#fff;color:#1B1117;font-size:16px')} />
        <div className="hp-field" aria-hidden="true">
          <label htmlFor="x-news-company">Company</label>
          <input id="x-news-company" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>
        <button data-btn="1" type="submit" disabled={status === 'sending'} className="ac-98" style={sx(`height:48px;padding:0 16px;border:0;border-radius:10px;background:#F3385F;color:var(--on-crimson);font-size:var(--btn);font-weight:600;cursor:pointer;opacity:${status === 'sending' ? 0.6 : 1}`)}>Subscribe</button>
      </div>
      {message ? <p id="x-news-msg" role="status" style={sx('margin:0;font-size:var(--bsm);color:#60565C')}>{message}</p> : null}
    </form>
  );
}
