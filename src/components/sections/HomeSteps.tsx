'use client';

import { PrimaryButton } from '@/components/ui/Buttons';
import { Badge } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import type { PicSpec } from '@/components/ui/Pic';
import { useAutoSteps } from '@/hooks/useAutoSteps';
import { sx } from '@/lib/sx';

const STEPS: Array<{ title: string; desc: string; pic: PicSpec }> = [
  { title: 'Explore your options', desc: 'Browse office sizes and locations.', pic: { file: '043', pos: '35% 35%' } },
  { title: 'Talk to our team', desc: 'Share your workspace requirements or request a visit.', pic: { num: '2', icon: 'chat', cap: 'Talk to our team' } },
  { title: 'Find your fit', desc: 'Discuss availability and suitable arrangements with Xavier.', pic: { pid: 'home-47' } },
];

/** "How to get started": three auto-advancing tabs with a progress bar and a cross-fading panel. */
export function HomeSteps() {
  const { sectionRef, step, select, bar } = useAutoSteps(STEPS.length, { threshold: 0.35 });

  return (
    <section ref={sectionRef} data-tone="warm" data-steps="" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
      <div style={sx('max-width:1280px;margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:var(--stack)')}>
        <div style={sx('display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px 48px')}>
          <div style={sx('flex:1 1 420px;display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
            <Badge>How to get started</Badge>
            <h2 data-reveal="words" style={sx('margin:0;max-width:560px;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>Your next workspace starts here.</h2>
          </div>
          <PrimaryButton href="/find-a-space" size="sm" data-reveal="up" data-delay="400">Find your space</PrimaryButton>
        </div>
        <div role="tablist" aria-label="How to get started" style={sx('display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:28px 48px')}>
          {STEPS.map((s, i) => {
            const on = i === step;
            const b = bar(i);
            return (
              <button key={s.title} id={`home-step-tab-${i}`} data-reveal="rise" data-delay={200 + i * 100} type="button" role="tab" aria-selected={on} aria-controls="home-step-panel" tabIndex={on ? 0 : -1} onClick={() => select(i)} onKeyDown={(e) => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                const next = (i + (e.key === 'ArrowRight' ? 1 : STEPS.length - 1)) % STEPS.length;
                select(next);
                document.getElementById(`home-step-tab-${next}`)?.focus();
              }} style={sx('display:flex;flex-direction:column;gap:24px;padding:0;border:0;background:transparent;text-align:left;cursor:pointer;min-width:0')}>
                <span style={sx('display:block;width:100%;height:3px;background:rgba(25,81,94,.12);overflow:hidden')}><span style={sx(`display:block;height:100%;background:#F3385F;width:${b.width};transition:${b.transition}`)} /></span>
                <span style={sx(`display:flex;flex-direction:column;gap:8px;opacity:${on ? 1 : 0.62};transition:opacity .4s`)}>
                  <span style={sx('font-size:var(--tmd);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:#1B1117')}>{s.title}</span>
                  <span style={sx(`font-size:var(--bsm);line-height:1.3;color:${on ? '#60565C' : '#1B1117'};transition:color .4s`)}>{s.desc}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div id="home-step-panel" role="tabpanel" aria-labelledby={`home-step-tab-${step}`} style={sx('position:relative;aspect-ratio:1200/643;border-radius:12px;overflow:hidden;background:#fff;box-shadow:inset 0 0 0 1px rgba(25,81,94,.14)')}>
          {STEPS.map((s, i) => (
            <div key={s.title} aria-hidden={i !== step} style={sx(`background:#E0F3EF;overflow:hidden;position:absolute;inset:0;display:flex;align-items:flex-end;opacity:${i === step ? 1 : 0};transition:opacity .8s cubic-bezier(.44,0,.56,1)`)}>
              <Pic {...s.pic} sizes="(max-width: 759px) 100vw, 1200px" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
