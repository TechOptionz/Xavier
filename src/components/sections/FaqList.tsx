'use client';

import { useId, useState } from 'react';
import { FAQS } from '@/data/site';
import type { Faq } from '@/data/site';
import { sx } from '@/lib/sx';

const EASE = 'cubic-bezier(.4,0,.2,1)';

/** FAQ accordion. The first answer starts open; several can be open at once. */
export function FaqList({ items = FAQS }: { items?: Faq[] }) {
  const [open, setOpen] = useState<Record<number, boolean>>({ 0: true });
  const uid = useId();

  return (
    <div style={sx('display:flex;flex-direction:column;border-top:1px solid rgba(25,81,94,.14)')}>
      {items.map((f, i) => {
        const isOpen = !!open[i];
        const panelId = `${uid}-panel-${i}`;
        const buttonId = `${uid}-button-${i}`;
        return (
          <div key={f.q} style={sx('border-bottom:1px solid rgba(25,81,94,.14)')}>
            <button id={buttonId} type="button" onClick={() => setOpen((s) => ({ ...s, [i]: !s[i] }))} aria-expanded={isOpen} aria-controls={panelId} style={sx('width:100%;display:flex;justify-content:space-between;align-items:center;gap:24px;padding:24px 0;border:0;background:transparent;text-align:left;cursor:pointer;font-size:var(--blg);font-weight:500;line-height:1.4;letter-spacing:-0.02em;color:#1B1117')}>
              <span>{f.q}</span>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={sx('flex:none')}>
                <path d="M3 8h10" stroke="currentColor" strokeWidth="1.25" fill="none" />
                <path d="M8 3v10" stroke="currentColor" strokeWidth="1.25" fill="none" style={sx(`opacity:${isOpen ? 0 : 1};transition:opacity .4s ${EASE}`)} />
              </svg>
            </button>
            <div id={panelId} role="region" aria-labelledby={buttonId} style={sx(`display:grid;grid-template-rows:${isOpen ? '1fr' : '0fr'};opacity:${isOpen ? 1 : 0};visibility:${isOpen ? 'visible' : 'hidden'};transition:grid-template-rows .4s ${EASE},opacity .4s ${EASE},visibility .4s`)}>
              <div style={sx('overflow:hidden;min-height:0')}>
                <p style={sx('margin:0;padding:0 40px 24px 0;max-width:660px;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:#212529;text-wrap:pretty')}>{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
