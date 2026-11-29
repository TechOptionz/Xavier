'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { TextLink } from '@/components/ui/Buttons';
import { IMAGE_QUALITY, Pic, resolvePhoto } from '@/components/ui/Pic';
import { getMotion } from '@/lib/motion';
import { sx } from '@/lib/sx';

type Slot = 'TL' | 'TR' | 'BL' | 'BR' | 'TC' | 'BC';

// Three frame formats keep the composition on a grid: portrait (4:5) and landscape (4:3) in the side
// columns, a small 16:10 above and below the statement. Each is capped by viewport height so the
// columns never collide, and by px so the small source photographs are not stretched.
const PORTRAIT = { w: 'min(20vw, 420px, 36.8vh)', h: 'min(25vw, 525px, 46vh)' };
const LANDSCAPE = { w: 'min(20vw, 420px, 40vh)', h: 'min(15vw, 315px, 30vh)' };
const SMALL = { w: 'min(15vw, 320px, 28.8vh)', h: 'min(9.375vw, 200px, 18vh)' };
// Side columns sit 4% in from each edge, staggered top to bottom; all slots clear the centred statement.
const SLOTS: Record<Slot, { left: string; top: string; w: string; h: string }> = {
  TL: { left: '4%', top: '9%', ...PORTRAIT },
  BL: { left: '4%', top: '61%', ...LANDSCAPE },
  TR: { left: `calc(96% - ${LANDSCAPE.w})`, top: '11%', ...LANDSCAPE },
  BR: { left: `calc(96% - ${PORTRAIT.w})`, top: '46%', ...PORTRAIT },
  TC: { left: `calc(50% - ${SMALL.w} / 2)`, top: '6%', ...SMALL },
  BC: { left: `calc(50% - ${SMALL.w} / 2)`, top: '76%', ...SMALL },
};
// Each photograph (file id, focal point) and its slot in stages 1, 2 and 3 (null = hidden in that stage).
const PLAN: Array<[string, string, [Slot | null, Slot | null, Slot | null]]> = [
  ['010', '50% 55%', ['TL', null, 'BR']], ['152', '50% 40%', ['TR', 'BL', null]], ['165', '50% 55%', ['BL', null, 'TC']], ['163', '55% 60%', ['BR', null, null]], ['167', '50% 55%', ['BC', null, null]],
  ['150', '40% 50%', [null, 'TL', null]], ['154', '50% 50%', [null, 'TR', 'BL']], ['156', '50% 40%', [null, 'BR', 'TL']], ['169', '50% 55%', [null, 'TC', null]], ['171', '50% 55%', [null, 'BC', null]],
  ['155', '50% 45%', [null, null, 'TR']], ['151', '50% 50%', [null, null, 'BC']],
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
            {PLAN.map(([id, pos, slots]) => {
              const im = resolvePhoto({ file: id });
              if (!im) return null;
              const key = slots[stage] || slots.slice(0, stage).reverse().find(Boolean) || slots.find(Boolean) || 'TL';
              const { left, top, w, h } = SLOTS[key];
              const on = !!slots[stage];
              return (
                <div key={id} aria-hidden={!on} style={sx(`position:absolute;left:${left};top:${top};width:${w};height:${h};opacity:${on ? 1 : 0};transform:${on ? 'scale(1)' : 'scale(.9)'};border-radius:16px;overflow:hidden;background:#E0F3EF;box-shadow:0 24px 48px -24px rgba(27,17,23,.32);transition:left 1s ${SPRING},top 1s ${SPRING},width 1s ${SPRING},height 1s ${SPRING},opacity .7s ease,transform 1s ${SPRING}`)}>
                  <Image src={im.src} alt={im.alt} fill sizes="(max-width: 759px) 1px, 20vw" quality={IMAGE_QUALITY} loading="lazy" style={sx(`object-fit:cover;object-position:${pos};display:block`)} />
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
