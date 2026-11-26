'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { TextLink } from '@/components/ui/Buttons';
import { IMAGE_QUALITY, Pic, resolvePhoto } from '@/components/ui/Pic';
import { getMotion } from '@/lib/motion';
import { sx } from '@/lib/sx';

type Slot = 'TL' | 'TR' | 'BL' | 'BC' | 'BR';

// Five slots per stage, all clear of the centred statement. Tile sizes come from the placement map and are never enlarged.
const SLOTS: Record<Slot, [string, string]> = { TL: ['6%', '13%'], TR: ['78%', '11%'], BL: ['8%', '58%'], BC: ['43%', '70%'], BR: ['76%', '58%'] };
const CAP: Record<Slot, number> = { TL: 42, TR: 42, BL: 34, BC: 26, BR: 34 };
// Each photograph's slot in stages 1, 2 and 3 (null = hidden in that stage).
const PLAN: Array<[string, [Slot | null, Slot | null, Slot | null]]> = [
  ['home-09', ['TL', null, 'BC']], ['home-10', ['TR', null, null]], ['home-11', ['BL', null, 'BR']], ['home-12', ['BC', null, 'BL']], ['home-13', ['BR', null, null]],
  ['home-14', [null, 'TL', null]], ['home-15', [null, 'TR', null]], ['home-16', [null, 'BL', null]], ['home-17', [null, 'BC', null]], ['home-18', [null, 'BR', 'TR']], ['home-19', [null, null, 'TL']],
];
const SPRING = 'cubic-bezier(.22,1,.36,1)';

/**
 * Brand statement with a scroll-driven photo collage. The stage pins for three viewport heights; the
 * photographs appear, leave and reposition across three stages while the statement stays centred.
 * On mobile and with reduced motion it becomes a static three-photo composition.
 */
export function Collage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const motion = getMotion();
    return motion.track(el, (p) => {
      const next = motion.pinned() ? Math.min(2, Math.floor(p * 3)) : 0;
      setStage((s) => (s === next ? s : next));
    });
  }, []);

  return (
    <section data-tone="blush" style={sx('background:var(--s-bg)')}>
      <div ref={trackRef} data-track="1" style={sx('position:relative;min-height:calc(var(--pin) * 300vh)')}>
        <div style={sx('position:var(--stickpos);top:0;height:var(--stageh);min-height:calc(var(--pin) * 560px);overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--stack);padding:var(--sec) calc(var(--gut) + var(--pad))')}>
          <div aria-hidden="true" style={sx('position:absolute;inset:0;background-image:radial-gradient(rgba(243,56,95,.3) 1px,transparent 1.5px);background-size:24px 24px;-webkit-mask-image:radial-gradient(ellipse 60% 56% at 50% 50%,#000 10%,transparent 72%);mask-image:radial-gradient(ellipse 60% 56% at 50% 50%,#000 10%,transparent 72%)')} />
          <div style={sx('display:var(--dnph);position:absolute;inset:0')}>
            {PLAN.map(([id, slots]) => {
              const im = resolvePhoto({ pid: id });
              if (!im) return null;
              const key = slots[stage] || slots.slice(0, stage).reverse().find(Boolean) || slots.find(Boolean) || 'TL';
              const [left, top] = SLOTS[key];
              const on = !!slots[stage];
              return (
                <div key={id} aria-hidden={!on} style={sx(`position:absolute;left:${left};top:${top};width:min(${im.w}px, 17vw, ${((CAP[key] * im.w) / im.h).toFixed(1)}vh);aspect-ratio:${im.w}/${im.h};opacity:${on ? 1 : 0};transform:${on ? 'scale(1)' : 'scale(.9)'};border-radius:12px;overflow:hidden;background:#E0F3EF;transition:left 1s ${SPRING},top 1s ${SPRING},width 1s ${SPRING},opacity .7s ease,transform 1s ${SPRING}`)}>
                  <Image src={im.src} alt={im.alt} fill sizes="(max-width: 759px) 1px, 17vw" quality={IMAGE_QUALITY} loading="lazy" style={sx(`object-fit:cover;object-position:${im.pos};display:block`)} />
                </div>
              );
            })}
          </div>
          <div style={sx('position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:var(--hg);max-width:min(560px,44vw);min-width:260px')}>
            <span style={sx('display:inline-flex;align-items:center;gap:10px;font-size:var(--cap);font-weight:500;color:#19515E')}>
              <span style={sx('width:28px;height:1px;background:#F3385F')} />Xavier Business Centre<span style={sx('width:28px;height:1px;background:#F3385F')} />
            </span>
            <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.12;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>Space to work. Room to grow.</h2>
            <p data-reveal="fade" data-delay="400" style={sx('margin:0;max-width:400px;font-size:var(--blg);font-weight:300;line-height:1.45;letter-spacing:-0.02em;color:#212529')}>Find an environment that supports the way your business works.</p>
            <TextLink href="/spaces" color="#19515E">Explore our spaces</TextLink>
          </div>
          <div style={sx('position:relative;display:var(--dph);width:100%;justify-content:center;align-items:flex-end;gap:10px')}>
            <div style={sx('flex:0 1 260px;position:relative;aspect-ratio:260/317;border-radius:12px;overflow:hidden;background:#E0F3EF;min-width:0')}><Pic pid="home-24" sizes="34vw" /></div>
            <div style={sx('flex:0 1 300px;position:relative;aspect-ratio:1/1;border-radius:12px;overflow:hidden;background:#E0F3EF;min-width:0')}><Pic pid="home-25" sizes="34vw" /></div>
            <div style={sx('flex:0 1 276px;position:relative;aspect-ratio:276/207;border-radius:12px;overflow:hidden;background:#E0F3EF;min-width:0')}><Pic pid="home-26" sizes="34vw" /></div>
          </div>
          <div aria-hidden="true" style={sx('display:var(--dnphf);position:absolute;left:50%;bottom:28px;transform:translateX(-50%);gap:8px')}>
            {[0, 1, 2].map((i) => <span key={i} style={sx(`width:28px;height:2px;background:${i === stage ? '#F3385F' : 'rgba(25,81,94,.25)'};transition:background .4s`)} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
