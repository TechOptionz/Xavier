'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { HERO_IMAGE_QUALITY, resolvePhoto } from '@/components/ui/Pic';
import { getMotion } from '@/lib/motion';
import { sx } from '@/lib/sx';

const SEQUENCE = ['home-01', 'home-02', 'home-03', 'home-04', 'home-04b', 'home-04c'];
const INTERVAL_MS = 3000;

/** Home hero photograph. Cross-fades through the six-image workspace sequence every three seconds
 *  while the hero is on screen; holds on the first image with reduced motion. */
export function HeroRotator() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // Only the first photograph is in the server HTML. The others are added once the page has
  // loaded, so they never compete with the first (the largest contentful paint) for bandwidth.
  const [rest, setRest] = useState(false);
  const restRef = useRef(false);

  useEffect(() => {
    let timer = 0;
    const arm = () => { timer = window.setTimeout(() => { restRef.current = true; setRest(true); }, 1200); };
    if (document.readyState === 'complete') arm();
    else window.addEventListener('load', arm, { once: true });
    return () => { window.clearTimeout(timer); window.removeEventListener('load', arm); };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const el = frameRef.current;
      if (document.hidden || getMotion().reduce || !el || !restRef.current) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      setActive((i) => (i + 1) % SEQUENCE.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div ref={frameRef} data-hero-rotator="" data-active={active} style={sx('position:relative;height:var(--heroph);border-radius:16px;overflow:hidden;background:var(--s-card);border:1px solid var(--s-line)')}>
      {SEQUENCE.map((id, i) => {
        const p = resolvePhoto({ pid: id });
        if (!p || (i > 0 && !rest)) return null;
        return (
          <Image
            key={id}
            src={p.src}
            alt={p.alt}
            fill
            sizes="(max-width: 759px) calc(100vw - 48px), 600px"
            quality={HERO_IMAGE_QUALITY}
            preload={i === 0}
            fetchPriority={i === 0 ? 'high' : undefined}
            loading={i === 0 ? undefined : 'eager'}
            aria-hidden={i !== active}
            style={sx(`object-fit:cover;object-position:${p.pos};opacity:${i === active ? 1 : 0};transition:opacity .7s cubic-bezier(.22,1,.36,1);display:block`)}
          />
        );
      })}
    </div>
  );
}
