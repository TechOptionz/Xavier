'use client';

import { PrimaryButton } from '@/components/ui/Buttons';
import { Badge } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import type { PicSpec } from '@/components/ui/Pic';
import { useAutoSteps } from '@/hooks/useAutoSteps';
import { sx } from '@/lib/sx';

const STEPS: Array<{ title: string; desc: string; pic: PicSpec }> = [
  { title: 'Explore your options', desc: 'Browse office sizes and locations.', pic: { file: '043', pos: '35% 35%' } },
  { title: 'Talk to our team', desc: 'Share your workspace requirements or request a visit.', pic: { file: '152' } },
  { title: 'Find your fit', desc: 'Discuss availability and suitable arrangements with Xavier.', pic: { pid: 'home-47' } },
];

const NEXT_KEYS = ['ArrowRight', 'ArrowDown'];
const PREV_KEYS = ['ArrowLeft', 'ArrowUp'];

/**
 * "How to get started": three auto-advancing numbered steps beside a cross-fading photograph.
 * The steps are a vertical tab list; each one carries its own progress line.
 */
export function HomeSteps() {
  const { sectionRef, step, select, bar } = useAutoSteps(STEPS.length, { threshold: 0.35 });

  return (
    <section ref={sectionRef} data-tone="warm" data-steps="" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
      <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:var(--stack)')}>
        <div style={sx('display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px 48px')}>
          <div style={sx('flex:1 1 420px;display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
            <Badge>How to get started</Badge>
            <h2 data-reveal="words" style={sx('margin:0;max-width:560px;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>Your next workspace starts here.</h2>
          </div>
          <PrimaryButton href="/find-a-space" size="sm" data-reveal="up" data-delay="400">Find your space</PrimaryButton>
        </div>
        <div style={sx('display:grid;grid-template-columns:var(--split);gap:var(--splitgap);align-items:stretch')}>
          <div role="tablist" aria-label="How to get started" aria-orientation="vertical" style={sx('display:flex;flex-direction:column;min-width:0')}>
            {STEPS.map((s, i) => {
              const on = i === step;
              const b = bar(i);
              return (
                <button key={s.title} id={`home-step-tab-${i}`} data-reveal="rise" data-delay={200 + i * 100} type="button" role="tab" aria-selected={on} aria-controls="home-step-panel" tabIndex={on ? 0 : -1} onClick={() => select(i)} onKeyDown={(e) => {
                  const fwd = NEXT_KEYS.includes(e.key);
                  if (!fwd && !PREV_KEYS.includes(e.key)) return;
                  e.preventDefault();
                  const next = (i + (fwd ? 1 : STEPS.length - 1)) % STEPS.length;
                  select(next);
                  document.getElementById(`home-step-tab-${next}`)?.focus();
                }} style={sx('flex:1 1 auto;display:flex;flex-direction:column;padding:0;border:0;background:transparent;text-align:left;cursor:pointer;min-width:0')}>
                  <span style={sx('display:block;width:100%;height:2px;background:rgba(25,81,94,.14);overflow:hidden')}><span style={sx(`display:block;height:100%;background:#F3385F;width:${b.width};transition:${b.transition}`)} /></span>
                  <span style={sx(`flex:1 1 auto;display:flex;align-items:flex-start;gap:clamp(16px,2.4vw,32px);padding:clamp(20px,2.4vw,32px) 0;opacity:${on ? 1 : 0.55};transition:opacity .4s`)}>
                    <span aria-hidden="true" style={sx(`flex:none;min-width:2ch;padding-top:.35em;font-size:var(--bsm);font-weight:500;line-height:1.2;font-variant-numeric:tabular-nums;color:${on ? '#19515E' : '#1B1117'};transition:color .4s`)}>{String(i + 1).padStart(2, '0')}</span>
                    <span style={sx('display:flex;flex-direction:column;gap:10px;min-width:0')}>
                      <span style={sx('font-size:var(--h4);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:#1B1117')}>{s.title}</span>
                      <span style={sx(`max-width:420px;font-size:var(--blg);line-height:1.45;color:${on ? '#60565C' : '#1B1117'};transition:color .4s`)}>{s.desc}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div id="home-step-panel" role="tabpanel" aria-labelledby={`home-step-tab-${step}`} data-reveal="block" data-delay="200" style={sx('position:relative;aspect-ratio:5/4;min-width:0;border-radius:12px;overflow:hidden;background:#E0F3EF;box-shadow:inset 0 0 0 1px rgba(25,81,94,.14)')}>
            {STEPS.map((s, i) => (
              <div key={s.title} aria-hidden={i !== step} style={sx(`overflow:hidden;position:absolute;inset:0;opacity:${i === step ? 1 : 0};transition:opacity .8s cubic-bezier(.44,0,.56,1)`)}>
                <Pic {...s.pic} sizes="(max-width: 759px) 100vw, 50vw" />
              </div>
            ))}
            <span aria-hidden="true" style={sx('position:absolute;left:16px;bottom:16px;display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;background:rgba(255,255,255,.92);font-size:var(--cap);font-weight:500;line-height:1;font-variant-numeric:tabular-nums;color:#19515E')}>
              <span>{String(step + 1).padStart(2, '0')}</span>
              <span style={sx('opacity:.45')}>/ {String(STEPS.length).padStart(2, '0')}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
