'use client';

import { useEffect, useRef, useState } from 'react';
import { PrimaryButton } from '@/components/ui/Buttons';
import { Eyebrow } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import type { PicSpec } from '@/components/ui/Pic';
import type { Tone } from '@/data/services';
import { useAutoSteps } from '@/hooks/useAutoSteps';
import { getMotion } from '@/lib/motion';
import { sx } from '@/lib/sx';

export interface ProcessStep { n: string; title: string; desc: string; pic: PicSpec }

const H2 = 'margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance';

/**
 * Scroll-controlled workflow. The stage pins for 2.5 viewport heights; scroll progress selects the
 * active step, fills the vertical progress line and cross-fades the step panel. Each step is also a
 * manual tab: on desktop it scrolls to that step's position, elsewhere it switches directly.
 *
 * Inactive steps are dimmed to 62% as designed; their secondary text switches to the primary text
 * colour while dimmed so it still meets WCAG AA contrast (4.5:1).
 */
export function ProcessFlow({ tone, heading, steps, enquireHref }: { tone: Tone; heading: string; steps: ProcessStep[]; enquireHref: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const count = steps.length;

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
      <div ref={trackRef} data-track="1" style={sx('position:relative;min-height:calc(var(--pin) * 250vh)')}>
        <div style={sx('position:var(--stickpos);top:0;min-height:var(--stageh);display:flex;align-items:center;padding:clamp(84px,12vh,116px) 0 clamp(36px,6vh,64px)')}>
          <div style={sx('width:100%;max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:grid;grid-template-columns:var(--split);gap:var(--stack) var(--splitgap);align-items:center')}>
            <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
              <Eyebrow>Process</Eyebrow>
              <h2 data-reveal="words" style={sx(H2)}>{heading}</h2>
              <div role="tablist" aria-orientation="vertical" aria-label="Process steps" style={sx('position:relative;width:100%;display:flex;flex-direction:column;padding-left:24px')}>
                <span aria-hidden="true" style={sx('position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--s-line)')}><span style={sx('display:block;width:100%;height:calc(var(--p, 0) * 100%);background:#F3385F')} /></span>
                {steps.map((s, i) => (
                  <button key={s.n} type="button" role="tab" aria-selected={i === step} onClick={() => go(i)} style={sx(`display:flex;gap:18px;align-items:flex-start;padding:16px 0;border:0;border-bottom:1px solid var(--s-line);background:transparent;text-align:left;cursor:pointer;opacity:${i === step ? 1 : 0.62};transition:opacity .4s`)}>
                    <span style={sx(`flex:none;padding-top:3px;font-size:var(--cap);font-weight:500;color:${i === step ? 'var(--s-sub)' : 'var(--s-fg)'};transition:color .4s`)}>{s.n}</span>
                    <span style={sx('display:flex;flex-direction:column;gap:6px;min-width:0')}>
                      <span style={sx('font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:var(--s-fg)')}>{s.title}</span>
                      <span style={sx(`font-size:var(--bsm);line-height:1.45;color:${i === step ? 'var(--s-sub)' : 'var(--s-fg)'};transition:color .4s`)}>{s.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
              <PrimaryButton href={enquireHref}>Get assistance</PrimaryButton>
            </div>
            <div style={sx('position:relative;aspect-ratio:4/3;max-height:62vh;border-radius:16px;overflow:hidden;background:#fff;min-width:0')}>
              {steps.map((s, i) => (
                <div key={s.n} aria-hidden={i !== step} style={sx(`background:#E0F3EF;overflow:hidden;position:absolute;inset:0;display:flex;align-items:flex-end;opacity:${i === step ? 1 : 0};transition:opacity .8s cubic-bezier(.44,0,.56,1)`)}>
                  <Pic {...s.pic} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Auto-advancing tabbed process (available to service pages configured with `steps: 'tabs'`). */
export function ProcessTabs({ steps }: { steps: ProcessStep[] }) {
  const { sectionRef, step, select, bar } = useAutoSteps(steps.length, { threshold: 0.3 });
  const active = steps[step];

  return (
    <div ref={sectionRef as React.RefObject<HTMLDivElement>} style={sx('display:flex;flex-direction:column;gap:var(--stack)')}>
      <div role="tablist" aria-label="Process steps" style={sx('display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:28px 48px')}>
        {steps.map((s, i) => {
          const b = bar(i);
          return (
            <button key={s.n} data-reveal="rise" data-delay={200 + i * 100} type="button" role="tab" aria-selected={i === step} onClick={() => select(i)} style={sx('display:flex;flex-direction:column;gap:20px;padding:0;border:0;background:transparent;text-align:left;cursor:pointer;min-width:0')}>
              <span style={sx('display:block;width:100%;height:3px;background:var(--s-line);overflow:hidden')}><span style={sx(`display:block;height:100%;background:#F3385F;width:${b.width};transition:${b.transition}`)} /></span>
              <span style={sx(`display:flex;flex-direction:column;gap:8px;opacity:${i === step ? 1 : 0.62};transition:opacity .4s`)}>
                <span style={sx(`font-size:var(--cap);font-weight:500;color:${i === step ? 'var(--s-sub)' : 'var(--s-fg)'};transition:color .4s`)}>Step {s.n}</span>
                <span style={sx('font-size:var(--tmd);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:var(--s-fg)')}>{s.title}</span>
              </span>
            </button>
          );
        })}
      </div>
      {active ? (
        <div aria-live="polite" style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:16px 40px;padding:clamp(24px,4vw,40px);border-radius:16px;background:#fff;border:1px solid rgba(25,81,94,.14)')}>
          <span style={sx('flex:none;font-size:var(--h1s);font-weight:400;line-height:1;letter-spacing:-0.03em;color:#19515E')}>{active.n}</span>
          <div style={sx('flex:1 1 320px;display:flex;flex-direction:column;gap:8px;min-width:0')}>
            <span style={sx('font-size:var(--h4);font-weight:400;line-height:1.2;letter-spacing:-0.02em;color:#1B1117')}>{active.title}</span>
            <span style={sx('max-width:560px;font-size:var(--blg);font-weight:300;line-height:1.45;color:#212529')}>{active.desc}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
