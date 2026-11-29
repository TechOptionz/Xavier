'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { LocGrid } from '@/components/locations/LocGrid';
import { PrimaryButton, TextLink } from '@/components/ui/Buttons';
import { Badge } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import { LOCATIONS, pad2 } from '@/data/site';
import { getMotion } from '@/lib/motion';
import { sx } from '@/lib/sx';

const EXPO = 'cubic-bezier(.19,1,.22,1)';
const N = LOCATIONS.length;
const LINK_CSS = 'letter-spacing:-0.02em';

/**
 * Home "Find us" showcase. On desktop the stage pins while vertical scrolling steps through the
 * locations: the active name opens its details and its photograph wipes in over the previous one.
 * The crimson rule above the active name tracks progress through that location's scroll segment.
 * On mobile and with reduced motion (the --pin:0 layouts) it falls back to the photo-card grid.
 */
export function LocShowcase() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // Location under the cursor: previews its details and photograph until the pointer leaves or the scroll step changes.
  const [hover, setHover] = useState<number | null>(null);
  const lastIdx = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    const motion = getMotion();
    return motion.track(track, (p, el) => {
      if (!motion.pinned()) return;
      const pos = p * N;
      const idx = Math.min(N - 1, Math.floor(pos));
      el.style.setProperty('--seg', (pos - idx).toFixed(4));
      if (idx !== lastIdx.current) { lastIdx.current = idx; setHover(null); }
      setActive(idx);
    });
  }, []);

  // Scrolls to the middle of a location's segment of the pinned track.
  const go = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const span = track.offsetHeight - window.innerHeight;
    if (span <= 0) { setActive(i); return; }
    getMotion().stop();
    window.scrollTo({ top: track.getBoundingClientRect().top + window.scrollY + ((i + 0.5) / N) * span, behavior: 'smooth' });
  };

  const shown = hover ?? active;
  const current = LOCATIONS[shown];

  return (
    <section data-tone="white" style={sx('background:var(--s-bg)')}>
      <div ref={trackRef} data-track="1" style={sx('position:relative;min-height:var(--lsh)')}>
        <div style={sx('position:var(--stickpos);top:0;min-height:var(--stageh);display:flex;flex-direction:column;padding:var(--lspad);overflow:hidden')}>
          <div style={sx('flex:1;width:100%;max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:grid;grid-template-columns:var(--split);grid-template-rows:minmax(0,1fr);gap:var(--stack) clamp(32px,5vw,72px)')}>
            <div style={sx('display:flex;flex-direction:column;justify-content:center;gap:clamp(20px,3.4vh,36px);min-width:0')}>
              <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:clamp(12px,2vh,24px)')}>
                <div style={sx('width:100%;display:flex;justify-content:space-between;align-items:center;gap:16px')}>
                  <Badge variant="dark">Find us</Badge>
                  <span style={sx('display:var(--dnphf)')}><TextLink href="/locations" color="#19515E" css={LINK_CSS}>View all locations</TextLink></span>
                </div>
                <h2 data-reveal="words" style={sx('margin:0;max-width:560px;font-size:min(var(--h2),6vh);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>Your business, connected to Dubai.</h2>
                <p data-reveal="fade" data-delay="400" style={sx('display:var(--dtall);margin:0;max-width:440px;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:#212529;text-wrap:pretty')}>Explore Xavier&apos;s five advertised locations and find a workspace in an area that suits your team.</p>
              </div>

              <div onMouseLeave={() => setHover(null)} style={sx('display:var(--dnph);border-bottom:1px solid var(--s-line)')}>
                {LOCATIONS.map((l, i) => {
                  const on = i === shown;
                  return (
                    <div key={l.slug} onMouseEnter={() => setHover(i)} style={sx('position:relative;border-top:1px solid var(--s-line)')}>
                      <span aria-hidden="true" style={sx(`position:absolute;left:0;top:-1px;height:2px;background:#F3385F;width:${!on ? '0%' : i === active ? 'calc(var(--seg, 0) * 100%)' : '100%'}`)} />
                      <button type="button" aria-expanded={on} aria-controls={`loc-panel-${l.slug}`} onClick={() => go(i)} style={sx('display:flex;align-items:baseline;gap:16px;width:100%;padding:clamp(8px,1.6vh,14px) 0;border:0;background:transparent;text-align:left;cursor:pointer')}>
                        <span style={sx(`flex:none;width:20px;font-size:var(--cap);font-weight:500;color:${on ? '#F3385F' : '#60565C'};transition:color .5s`)}>{pad2(i)}</span>
                        <span style={sx(`font-size:var(--h4);font-weight:${on ? 500 : 400};line-height:1.2;letter-spacing:-0.02em;color:${on ? '#1B1117' : 'rgba(27,17,23,.5)'};transform:translateX(${on ? '6px' : '0'});transition:color .5s,transform .7s ${EXPO}`)}>{l.name}</span>
                      </button>
                      <div id={`loc-panel-${l.slug}`} style={sx(`display:grid;grid-template-rows:${on ? '1fr' : '0fr'};visibility:${on ? 'visible' : 'hidden'};transition:grid-template-rows .7s ${EXPO},visibility 0s ${on ? '0s' : '.7s'}`)}>
                        <div style={sx('overflow:hidden;min-height:0')}>
                          <div style={sx(`display:flex;flex-direction:column;gap:8px;padding:0 0 16px 42px;opacity:${on ? 1 : 0};transition:opacity .5s ${on ? '.15s' : '0s'}`)}>
                            <p style={sx('margin:0;font-size:var(--bsm);line-height:1.3;color:#60565C')}>{l.address}</p>
                            <p style={sx('margin:0;max-width:440px;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:#212529;text-wrap:pretty')}>{l.desc}</p>
                            <div style={sx('display:flex;flex-wrap:wrap;gap:4px 28px')}>
                              <TextLink href={`/locations/${l.slug}`} color="#19515E" css={LINK_CSS}>View location</TextLink>
                              <TextLink href={`/find-a-space?location=${l.slug}`} color="#19515E" css={LINK_CSS}>Enquire about this location</TextLink>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={sx('display:var(--dnph);position:relative;container-type:inline-size;min-width:0;min-height:0')}>
              <Link href={`/locations/${current.slug}`} aria-label={current.name} tabIndex={-1} style={sx('position:absolute;inset:0;margin:auto 0;display:block;height:min(100%,108cqw);border-radius:16px;overflow:hidden;background:#E0F3EF')}>
                {LOCATIONS.map((l, i) => (
                  <span key={l.slug} aria-hidden={i !== shown} style={sx(`position:absolute;inset:0;z-index:${i};clip-path:${i <= shown ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)'};transition:clip-path 1.1s ${EXPO};will-change:clip-path`)}>
                    <span style={sx(`position:absolute;inset:0;transform:scale(${i <= shown ? 1 : 1.16});transition:transform 1.6s ${EXPO}`)}>
                      <Pic pid={`locations-${pad2(i + 5)}`} sizes="(max-width: 1199px) 50vw, 600px" />
                    </span>
                  </span>
                ))}
                <span data-tone="deep" style={sx(`position:absolute;z-index:${N};left:16px;bottom:16px;max-width:calc(100% - 32px);display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:12px;background:var(--s-bg)`)}>
                  <span style={sx('flex:none;width:7px;height:7px;transform:rotate(45deg);border:1.25px solid #58CBC0')} />
                  <span style={sx('font-size:var(--bsm);font-weight:500;line-height:1.3;color:var(--s-fg)')}>{current.name}</span>
                  <span style={sx('font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>{pad2(shown)} / {String(N).padStart(2, '0')}</span>
                </span>
              </Link>
            </div>

            <div style={sx('grid-column:1 / -1;display:var(--dph);flex-direction:column;gap:var(--stack);min-width:0')}>
              <LocGrid variant="cards" />
              <PrimaryButton href="/locations" size="sm" css="align-self:flex-start">View all locations</PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
