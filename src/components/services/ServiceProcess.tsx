'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { PrimaryButton } from '@/components/ui/Buttons';
import { Eyebrow } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import type { ProcessLayout, Tone } from '@/data/services';
import { getMotion } from '@/lib/motion';
import { sx } from '@/lib/sx';

/** `photo` is a three-digit file prefix from data/images.ts (FILES). */
export interface ProcessStep { n: string; title: string; desc: string; photo: string }

interface ProcessProps { tone: Tone; heading: string; steps: ProcessStep[]; enquireHref: string }

const H2 = 'margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance';
const SECTION = 'background:var(--s-bg);padding:var(--sec) var(--gut)';
const WRAP = 'max-width:var(--maxw);margin:0 auto;padding:0 var(--pad)';
const SIZES = '(max-width: 759px) 100vw, 760px';

/** Eyebrow, heading and an optional action on one row. */
function Head({ heading, children }: { heading: string; children?: ReactNode }) {
  return (
    <div style={sx('display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:20px 48px')}>
      <div style={sx('flex:1 1 420px;display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
        <Eyebrow>Process</Eyebrow>
        <h2 data-reveal="words" style={sx(H2)}>{heading}</h2>
      </div>
      {children}
    </div>
  );
}

/** Thin scroll-progress bar for the pinned layouts (hidden where the stage is not pinned). */
function Progress({ count }: { count: number }) {
  return (
    <div aria-hidden="true" style={sx('display:var(--dnphf);align-items:center;gap:16px')}>
      <span style={sx('font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>01</span>
      <span style={sx('flex:1;display:block;height:2px;background:var(--s-line)')}><span style={sx('display:block;height:100%;width:calc(var(--p, 0) * 100%);background:#F3385F')} /></span>
      <span style={sx('font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>{String(count).padStart(2, '0')}</span>
    </div>
  );
}

/** Tracks the pinned stage and maps its scroll progress onto `slots` equal steps. */
function usePinnedStep(slots: number) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const motion = getMotion();
    return motion.track(el, (p) => {
      if (!motion.pinned()) return;
      const next = Math.min(slots - 1, Math.floor(p * slots));
      setStep((s) => (s === next ? s : next));
    });
  }, [slots]);

  /** Scrolls to the middle of a step's slot when pinned; otherwise switches directly. */
  const go = (i: number) => {
    const el = trackRef.current;
    const motion = getMotion();
    if (el && motion.pinned()) {
      motion.stop();
      const top = el.getBoundingClientRect().top + window.scrollY;
      const span = el.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + span * ((i + 0.5) / slots), behavior: 'smooth' });
    } else setStep(i);
  };

  return { trackRef, step, go };
}

/**
 * Pinned split. The stage pins for 2.5 viewport heights; scroll progress selects the active step,
 * fills the vertical progress line and cross-fades that step's photograph. Each step is also a tab
 * that scrolls to its position. On mobile the steps stack with their photograph inline.
 *
 * Inactive steps are dimmed to 62% as designed; their secondary text switches to the primary text
 * colour while dimmed so it still meets WCAG AA contrast (4.5:1).
 */
function ProcessFlow({ tone, heading, steps, enquireHref }: ProcessProps) {
  const { trackRef, step, go } = usePinnedStep(steps.length);

  return (
    <section data-tone={tone} data-flow="" data-process="scroll" style={sx('background:var(--s-bg);padding:0 var(--gut)')}>
      <div ref={trackRef} data-track="1" style={sx('position:relative;min-height:calc(var(--pin) * 250vh)')}>
        <div style={sx('position:var(--stickpos);top:0;min-height:var(--stageh);display:flex;align-items:center;padding:clamp(84px,12vh,116px) 0 clamp(36px,6vh,64px)')}>
          <div style={sx(`width:100%;${WRAP};display:grid;grid-template-columns:var(--split);gap:var(--stack) var(--splitgap);align-items:center`)}>
            <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
              <Eyebrow>Process</Eyebrow>
              <h2 data-reveal="words" style={sx(H2)}>{heading}</h2>
              <div role="tablist" aria-orientation="vertical" aria-label="Process steps" style={sx('position:relative;width:100%;display:flex;flex-direction:column;padding-left:24px')}>
                <span aria-hidden="true" style={sx('position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--s-line)')}><span style={sx('display:block;width:100%;height:calc(var(--p, 0) * 100%);background:#F3385F')} /></span>
                {steps.map((s, i) => (
                  <button key={s.n} type="button" role="tab" aria-selected={i === step} onClick={() => go(i)} className="pr-ftab">
                    <span className="pr-fsub" style={sx('flex:none;padding-top:3px;font-size:var(--cap);font-weight:500')}>{s.n}</span>
                    <span style={sx('flex:1;display:flex;flex-direction:column;gap:6px;min-width:0')}>
                      <span style={sx('font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:var(--s-fg)')}>{s.title}</span>
                      <span className="pr-fsub" style={sx('font-size:var(--bsm);line-height:1.45')}>{s.desc}</span>
                      <span className="pr-finline"><Pic file={s.photo} sizes="100vw" /></span>
                    </span>
                  </button>
                ))}
              </div>
              <PrimaryButton href={enquireHref}>Get assistance</PrimaryButton>
            </div>
            <div className="pr-fstage">
              {steps.map((s, i) => (
                <div key={s.n} aria-hidden={i !== step} data-on={i === step ? '' : undefined} style={sx(`position:absolute;inset:0;overflow:hidden;opacity:${i === step ? 1 : 0};transition:opacity .8s cubic-bezier(.44,0,.56,1)`)}>
                  <div className="pr-zoom"><Pic file={s.photo} sizes={SIZES} /></div>
                  <span className="pr-shade" />
                  <span className="pr-fcap">
                    <span className="pr-fnum">{s.n}</span>
                    <span style={sx('display:flex;flex-direction:column;gap:4px;min-width:0')}>
                      <span style={sx('font-size:var(--cap);font-weight:500;color:rgba(255,255,255,.84)')}>Step {s.n} of {String(steps.length).padStart(2, '0')}</span>
                      <span style={sx('font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:#fff')}>{s.title}</span>
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Horizontal rail. The stage pins and vertical scrolling moves the row of step cards sideways (the
 * distance is measured from the row's real overflow); the card nearest the reading position is
 * highlighted and each photograph drifts inside its frame. Natively swipeable when not pinned.
 */
function ProcessRail({ tone, heading, steps, enquireHref }: ProcessProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const count = steps.length;

  useEffect(() => {
    const track = trackRef.current;
    const view = viewRef.current;
    const row = rowRef.current;
    if (!track || !view || !row) return undefined;
    const motion = getMotion();
    const layout = () => {
      const dist = Math.max(0, row.scrollWidth - view.clientWidth);
      const pin = motion.pinned() && dist > 0;
      track.style.setProperty('--dist', `${dist}px`);
      track.style.minHeight = pin ? `calc(100vh + ${dist}px)` : '';
      setLive(pin);
      motion.remeasure();
    };
    const off = motion.track(track, (p) => {
      const next = Math.round(p * (count - 1));
      setActive((a) => (a === next ? a : next));
    });
    const ro = new ResizeObserver(layout);
    ro.observe(row);
    window.addEventListener('resize', layout);
    layout();
    return () => { ro.disconnect(); window.removeEventListener('resize', layout); off(); };
  }, [count]);

  return (
    <section data-tone={tone} data-process="rail" style={sx('background:var(--s-bg)')}>
      <div ref={trackRef} data-track="1" style={sx('position:relative')}>
        <div style={sx('position:var(--stickpos);top:0;min-height:var(--stageh);display:flex;flex-direction:column;justify-content:center;gap:clamp(22px,4vh,44px);padding:clamp(84px,12vh,112px) 0 clamp(32px,5vh,56px);overflow:hidden')}>
          <div style={sx('padding:0 var(--gut)')}><div style={sx(WRAP)}><Head heading={heading} /></div></div>
          <div ref={viewRef} style={sx('overflow-x:var(--hsov);overflow-y:hidden;scroll-snap-type:x proximity')}>
            <ol ref={rowRef} className="pr-rail" data-live={live ? '' : undefined}>
              {steps.map((s, i) => (
                <li key={s.n} className="pr-rcard" data-on={i === active ? '' : undefined}>
                  <div className="pr-rphoto">
                    <div className="pr-drift"><Pic file={s.photo} sizes="(max-width: 759px) 320px, 720px" /></div>
                    <span className="pr-shade" />
                    <span aria-hidden="true" className="pr-rnum">{s.n}</span>
                  </div>
                  <div style={sx('display:flex;gap:16px;align-items:flex-start')}>
                    <span style={sx('flex:none;padding-top:5px;font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>Step {s.n}</span>
                    <div style={sx('display:flex;flex-direction:column;gap:8px;min-width:0')}>
                      <h3 style={sx('margin:0;font-size:var(--h4);font-weight:400;line-height:1.2;letter-spacing:-0.02em;color:var(--s-fg)')}>{s.title}</h3>
                      <p style={sx('margin:0;max-width:440px;font-size:var(--blg);font-weight:300;line-height:1.5;color:var(--s-fg)')}>{s.desc}</p>
                    </div>
                  </div>
                </li>
              ))}
              <li className="pr-rend" data-tone="deep">
                <span aria-hidden="true" style={sx('width:9px;height:9px;transform:rotate(45deg);border:1.5px solid #58CBC0')} />
                <span style={sx('font-size:var(--h4);font-weight:400;line-height:1.2;letter-spacing:-0.02em;color:var(--s-fg);text-wrap:balance')}>Ready to take the first step?</span>
                <PrimaryButton href={enquireHref}>Get assistance</PrimaryButton>
              </li>
            </ol>
          </div>
          <div style={sx('padding:0 var(--gut)')}><div style={sx(WRAP)}><Progress count={count} /></div></div>
        </div>
      </div>
    </section>
  );
}

const STACK_TONES: Tone[] = ['soft', 'blush', 'deep'];

/**
 * Stacking cards. Each step is a full-width card (text beside its photograph) that sticks under the
 * header; the next card slides over it while the covered card eases back (`--c`, 0..1 covered).
 */
function ProcessStack({ tone, heading, steps, enquireHref }: ProcessProps) {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const motion = getMotion();
    return motion.track(list, () => {
      const cards = Array.from(list.children) as HTMLElement[];
      const rects = cards.map((c) => c.getBoundingClientRect());
      cards.forEach((card, i) => {
        const next = rects[i + 1];
        const covered = next && motion.pinned() ? Math.min(1, Math.max(0, (rects[i].bottom - next.top) / Math.max(1, rects[i].height))) : 0;
        card.style.setProperty('--c', covered.toFixed(3));
      });
    });
  }, []);

  return (
    <section data-tone={tone} data-process="stack" style={sx(SECTION)}>
      <div style={sx(`${WRAP};display:flex;flex-direction:column;gap:var(--stack)`)}>
        <Head heading={heading}><PrimaryButton href={enquireHref} data-reveal="up" data-delay="400">Get assistance</PrimaryButton></Head>
        <ol ref={listRef} className="pr-stack">
          {steps.map((s, i) => (
            <li key={s.n} className="pr-scard" data-tone={STACK_TONES[i % STACK_TONES.length]} style={sx(`top:calc(104px + ${i * 22}px)`)}>
              <div style={sx('display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;gap:32px;padding:clamp(24px,4vw,52px);min-width:0')}>
                <span style={sx('display:flex;align-items:center;gap:10px;font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>
                  <span aria-hidden="true" style={sx('width:7px;height:7px;transform:rotate(45deg);background:#F3385F')} />Step {s.n} of {String(steps.length).padStart(2, '0')}
                </span>
                <div style={sx('display:flex;flex-direction:column;gap:14px;min-width:0')}>
                  <span aria-hidden="true" style={sx('font-size:clamp(56px,7vw,104px);font-weight:400;line-height:.9;letter-spacing:-0.04em;color:var(--s-link)')}>{s.n}</span>
                  <h3 style={sx('margin:0;font-size:var(--h3);font-weight:400;line-height:1.15;letter-spacing:-0.02em;color:var(--s-fg);text-wrap:balance')}>{s.title}</h3>
                  <p style={sx('margin:0;max-width:440px;font-size:var(--blg);font-weight:300;line-height:1.5;color:var(--s-fg)')}>{s.desc}</p>
                </div>
              </div>
              <div className="pr-smedia"><Pic file={s.photo} sizes={SIZES} /></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * Alternating timeline. Every row is its own scroll track (`--p`, set by the motion engine), so the
 * photograph wipes in and drifts, the text rises and the numbered node turns crimson as the row
 * scrolls up the viewport, while the centre line fills with the section's progress. CSS only.
 */
function ProcessTimeline({ tone, heading, steps, enquireHref }: ProcessProps) {
  return (
    <section data-tone={tone} data-process="timeline" style={sx(SECTION)}>
      <div style={sx(`${WRAP};display:flex;flex-direction:column;gap:var(--stack)`)}>
        <Head heading={heading}><PrimaryButton href={enquireHref} data-reveal="up" data-delay="400">Get assistance</PrimaryButton></Head>
        <ol className="pr-tl" data-track="view">
          <li aria-hidden="true" className="pr-tl-line"><span /></li>
          {steps.map((s, i) => (
            <li key={s.n} className="pr-tl-row" data-track="view" data-flip={i % 2 ? '' : undefined}>
              <div className="pr-tl-media"><div className="pr-tl-shot"><Pic file={s.photo} sizes={SIZES} /></div></div>
              <span aria-hidden="true" className="pr-tl-node"><span>{s.n}</span></span>
              <div className="pr-tl-text">
                <span style={sx('font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>Step {s.n}</span>
                <h3 style={sx('margin:0;font-size:var(--h3);font-weight:400;line-height:1.15;letter-spacing:-0.02em;color:var(--s-fg);text-wrap:balance')}>{s.title}</h3>
                <p style={sx('margin:0;max-width:420px;font-size:var(--blg);font-weight:300;line-height:1.5;color:var(--s-fg)')}>{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * Expanding panels. The stage pins for 2.4 viewport heights and the three photographs sit side by
 * side; scroll progress opens one panel at a time to show its step. Panels are buttons that scroll
 * to their step. When not pinned every panel is open and they stack.
 */
function ProcessPanels({ tone, heading, steps, enquireHref }: ProcessProps) {
  const { trackRef, step, go } = usePinnedStep(steps.length);

  return (
    <section data-tone={tone} data-process="panels" style={sx('background:var(--s-bg);padding:0 var(--gut)')}>
      <div ref={trackRef} data-track="1" style={sx('position:relative;min-height:calc(var(--pin) * 240vh)')}>
        <div style={sx('position:var(--stickpos);top:0;min-height:var(--stageh);display:flex;align-items:center;padding:clamp(84px,12vh,112px) 0 clamp(32px,5vh,56px)')}>
          <div style={sx(`width:100%;${WRAP};display:flex;flex-direction:column;gap:clamp(20px,3.5vh,40px)`)}>
            <Head heading={heading}><PrimaryButton href={enquireHref}>Get assistance</PrimaryButton></Head>
            <ol className="pr-panels">
              {steps.map((s, i) => (
                <li key={s.n} className="pr-panel" data-on={i === step ? '' : undefined}>
                  <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>
                    <span className="pr-pshot"><Pic file={s.photo} sizes={SIZES} /></span>
                    <span className="pr-shade" style={sx('height:70%')} />
                    <span aria-hidden="true" className="pr-pnum">{s.n}</span>
                    <span className="pr-pbody">
                      <span className="pr-ptitle">{s.title}</span>
                      <span className="pr-pdesc"><span>{s.desc}</span></span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <Progress count={steps.length} />
          </div>
        </div>
      </div>
    </section>
  );
}

const LAYOUTS: Record<ProcessLayout, (props: ProcessProps) => ReactNode> = {
  scroll: ProcessFlow,
  rail: ProcessRail,
  stack: ProcessStack,
  timeline: ProcessTimeline,
  panels: ProcessPanels,
};

/** The "Process" section of a service page, in the layout its data selects (data/services.ts). */
export function ServiceProcess({ layout, ...props }: ProcessProps & { layout: ProcessLayout }) {
  const Layout = LAYOUTS[layout];
  return <Layout {...props} />;
}
