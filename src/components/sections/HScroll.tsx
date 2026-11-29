'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { PrimaryButton, TextLink } from '@/components/ui/Buttons';
import { Eyebrow } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import type { PicSpec } from '@/components/ui/Pic';
import { LOCATIONS, SERVICES, pad2 } from '@/data/site';
import type { Tone } from '@/data/services';
import { getMotion } from '@/lib/motion';
import { sx } from '@/lib/sx';

interface Card { title: string; desc: string; href: string; cta: string; pic: PicSpec }

function cardsFor(kind: 'services' | 'locations' | 'gallery'): Card[] {
  if (kind === 'services') return SERVICES.map((s) => ({ title: s.name, desc: s.copy, href: `/services/${s.slug}`, cta: 'View service', pic: { file: s.photo } }));
  if (kind === 'locations') return LOCATIONS.map((l, i) => ({ title: l.name, desc: l.address, href: `/locations/${l.slug}`, cta: 'View location', pic: { pid: `locations-${pad2(i + 5)}` } }));
  return LOCATIONS.map((l, i) => ({ title: l.name, desc: '', href: `/locations/${l.slug}`, cta: 'View location', pic: { pid: `gallery-${12 + i}` } }));
}

interface HScrollProps {
  kind: 'services' | 'locations' | 'gallery';
  tone?: Tone;
  label: string;
  heading: string;
  cta?: string;
  ctaHref?: string;
}

/**
 * Horizontal showcase. On desktop the stage pins and vertical scrolling moves the card row sideways;
 * the scroll distance is measured from the row's real overflow and re-measured on resize. On mobile
 * and with reduced motion the row becomes a native swipeable strip.
 */
export function HScroll({ kind, tone = 'warm', label, heading, cta, ctaHref = '/services' }: HScrollProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const view = viewRef.current;
    const row = rowRef.current;
    if (!track || !view || !row) return undefined;
    const motion = getMotion();
    const layout = () => {
      const dist = Math.max(0, row.scrollWidth - view.clientWidth);
      track.style.setProperty('--dist', `${dist}px`);
      track.style.minHeight = motion.pinned() && dist > 0 ? `calc(100vh + ${dist}px)` : '';
      motion.remeasure();
    };
    const off = motion.track(track);
    const ro = new ResizeObserver(layout);
    ro.observe(row);
    window.addEventListener('resize', layout);
    layout();
    return () => { ro.disconnect(); window.removeEventListener('resize', layout); off(); };
  }, []);

  const items = cardsFor(kind);
  const big = kind === 'gallery';
  const cardW = big ? 'clamp(280px,34vw,480px)' : 'clamp(270px,31vw,410px)';
  const photoH = big ? 'clamp(190px,36vh,320px)' : 'clamp(170px,34vh,330px)';

  return (
    <section data-tone={tone} style={sx('background:var(--s-bg)')}>
      <div ref={trackRef} data-track="1" style={sx('position:relative')}>
        <div style={sx('position:var(--stickpos);top:0;min-height:var(--stageh);display:flex;flex-direction:column;justify-content:center;gap:clamp(24px,4vh,48px);padding:clamp(72px,11vh,104px) 0 clamp(32px,5vh,56px);overflow:hidden')}>
          <div style={sx('padding:0 var(--gut)')}>
            <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px 48px')}>
              <div style={sx('flex:1 1 420px;display:flex;flex-direction:column;align-items:flex-start;gap:16px;min-width:0')}>
                <Eyebrow>{label}</Eyebrow>
                <h2 data-reveal="words" style={sx('margin:0;max-width:640px;font-size:var(--h2);font-weight:400;line-height:1.12;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}>{heading}</h2>
              </div>
              {cta ? <PrimaryButton href={ctaHref}>{cta}</PrimaryButton> : null}
            </div>
          </div>
          <div ref={viewRef} style={sx('overflow-x:var(--hsov);overflow-y:hidden;scroll-snap-type:x proximity')}>
            <div ref={rowRef} style={sx('display:flex;gap:20px;width:max-content;padding:0 calc(max((100vw - var(--maxw)) / 2, var(--gut)) + var(--pad));transform:translate3d(calc(var(--pin) * var(--p, 0) * var(--dist, 0px) * -1),0,0);will-change:transform')}>
              {items.map((c, i) => (
                <article key={c.href} style={sx(`flex:none;width:${cardW};display:flex;flex-direction:column;gap:16px;scroll-snap-align:start`)}>
                  <Link href={c.href} aria-label={c.title} tabIndex={-1} style={sx(`background:#E0F3EF;overflow:hidden;position:relative;height:${photoH};border-radius:16px;display:flex;align-items:flex-end;justify-content:space-between;gap:12px`)}>
                    <Pic {...c.pic} sizes="(max-width: 759px) 280px, 480px" />
                  </Link>
                  <div style={sx('display:flex;gap:16px;align-items:flex-start')}>
                    <span style={sx('flex:none;padding-top:5px;font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>{pad2(i)}</span>
                    <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:8px;min-width:0')}>
                      <h3 style={sx('margin:0;font-size:var(--h4);font-weight:400;line-height:1.2;letter-spacing:-0.02em;color:var(--s-fg)')}>{c.title}</h3>
                      {c.desc ? <p style={sx('margin:0;font-size:var(--bsm);line-height:1.45;color:var(--s-sub)')}>{c.desc}</p> : null}
                      <TextLink href={c.href}>{c.cta}</TextLink>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div style={sx('display:var(--dnph);padding:0 var(--gut)')}>
            <div aria-hidden="true" style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:flex;align-items:center;gap:16px')}>
              <span style={sx('font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>01</span>
              <span style={sx('flex:1;display:block;height:2px;background:var(--s-line)')}><span style={sx('display:block;height:100%;width:calc(var(--p, 0) * 100%);background:#F3385F')} /></span>
              <span style={sx('font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>{String(items.length).padStart(2, '0')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
