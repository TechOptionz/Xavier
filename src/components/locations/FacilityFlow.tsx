'use client';

import { useEffect, useRef, useState } from 'react';
import { PrimaryButton } from '@/components/ui/Buttons';
import { Eyebrow } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import type { PicSpec } from '@/components/ui/Pic';
import { pad2 } from '@/data/site';
import type { Tone } from '@/data/services';
import { getMotion } from '@/lib/motion';
import { sx } from '@/lib/sx';

export interface Facility { t: string; d: string; pic: PicSpec }

interface FacilityFlowProps {
  tone?: Tone;
  label: string;
  heading: string;
  note?: string;
  cta: string;
  ctaHref: string;
  items: Facility[];
}

/**
 * One facility at a time. The stage pins while the page scrolls; scroll progress selects the active
 * facility, fills the progress line, opens its description and cross-fades its photograph. Each row
 * is also a tab: on desktop it scrolls to that facility's position, elsewhere it switches directly.
 * Same mechanics as the service ProcessFlow.
 */
export function FacilityFlow({ tone = 'soft', label, heading, note, cta, ctaHref, items }: FacilityFlowProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const count = items.length;

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const motion = getMotion();
    return motion.track(el, (p) => {
      if (!motion.pinned()) return;
      const next = Math.min(count - 1, Math.floor(p * count));
      setStep((s) => (s === next ? s : next));
    });
  }, [count]);

  const go = (i: number) => {
    const el = trackRef.current;
    const motion = getMotion();
    if (el && motion.pinned()) {
      motion.stop();
      const top = el.getBoundingClientRect().top + window.scrollY;
      const span = el.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + span * ((i + 0.5) / count), behavior: 'smooth' });
    } else setStep(i);
  };

  return (
    <section data-tone={tone} data-flow="" style={sx('background:var(--s-bg);padding:0 var(--gut)')}>
      <div ref={trackRef} data-track="1" style={sx(`position:relative;min-height:calc(var(--pin) * ${count * 50}vh)`)}>
        <div style={sx('position:var(--stickpos);top:0;min-height:var(--stageh);display:flex;align-items:center;padding:clamp(84px,12vh,116px) 0 clamp(36px,6vh,64px)')}>
          <div style={sx('width:100%;max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:grid;grid-template-columns:var(--split);gap:var(--stack) var(--splitgap);align-items:center')}>
            <div style={sx('order:var(--flipp);display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
              <Eyebrow>{label}</Eyebrow>
              <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}>{heading}</h2>
              <div role="tablist" aria-orientation="vertical" aria-label="Facilities" style={sx('position:relative;width:100%;display:flex;flex-direction:column;padding-left:24px')}>
                <span aria-hidden="true" style={sx('position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--s-line)')}><span style={sx('display:block;width:100%;height:calc(var(--p, 0) * 100%);background:#F3385F')} /></span>
                {items.map((it, i) => {
                  const on = i === step;
                  return (
                    <button key={it.t} type="button" role="tab" aria-selected={on} onClick={() => go(i)} style={sx(`display:flex;gap:18px;align-items:flex-start;padding:14px 0;border:0;border-bottom:1px solid var(--s-line);background:transparent;text-align:left;cursor:pointer;opacity:${on ? 1 : 0.62};transition:opacity .4s`)}>
                      <span style={sx(`flex:none;padding-top:3px;font-size:var(--cap);font-weight:500;color:${on ? 'var(--s-sub)' : 'var(--s-fg)'};transition:color .4s`)}>{pad2(i)}</span>
                      <span style={sx('display:flex;flex-direction:column;min-width:0')}>
                        <span style={sx('font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:var(--s-fg)')}>{it.t}</span>
                        <span style={sx(`display:grid;grid-template-rows:${on ? '1fr' : '0fr'};transition:grid-template-rows .45s cubic-bezier(.44,0,.56,1)`)}>
                          <span style={sx('overflow:hidden;min-height:0')}>
                            <span style={sx('display:block;padding-top:6px;font-size:var(--bsm);line-height:1.45;color:var(--s-sub)')}>{it.d}</span>
                          </span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <PrimaryButton href={ctaHref}>{cta}</PrimaryButton>
            </div>
            <div style={sx('display:flex;flex-direction:column;gap:14px;min-width:0')}>
              <div style={sx('position:relative;aspect-ratio:4/3;max-height:62vh;border-radius:16px;overflow:hidden;background:#E0F3EF')}>
                {items.map((it, i) => (
                  <div key={it.t} aria-hidden={i !== step} style={sx(`overflow:hidden;position:absolute;inset:0;opacity:${i === step ? 1 : 0};transform:scale(${i === step ? 1 : 1.04});transition:opacity .8s cubic-bezier(.44,0,.56,1),transform 1.2s cubic-bezier(.22,.61,.36,1)`)}>
                    <Pic {...it.pic} sizes="(max-width: 759px) 100vw, 720px" />
                  </div>
                ))}
                <span aria-hidden="true" style={sx('position:absolute;left:16px;bottom:16px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.92);font-size:var(--cap);font-weight:500;letter-spacing:.02em;color:#19515E')}>{pad2(step)} / {pad2(count - 1)}</span>
              </div>
              {note ? <p style={sx('margin:0;font-size:var(--cap);line-height:1.45;color:var(--s-sub)')}>{note}</p> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
