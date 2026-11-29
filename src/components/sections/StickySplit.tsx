import { PrimaryButton } from '@/components/ui/Buttons';
import { Eyebrow } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import type { PicSpec } from '@/components/ui/Pic';
import { pad2 } from '@/data/site';
import type { Tone } from '@/data/services';
import { sx } from '@/lib/sx';

export interface StickyItem { pic: PicSpec; ar: string; mw?: string; t: string; d: string }

interface StickySplitProps {
  tone?: Tone;
  /** Side the sticky text column sits on (desktop). */
  side?: 'left' | 'right';
  label: string;
  heading: string;
  body: string;
  note?: string;
  cta?: string;
  ctaHref?: string;
  items: StickyItem[];
}

/**
 * Sticky text beside a scrolling column of media. The text column pins 128px below the top while the
 * media scroll past, and releases naturally at the end of the section. Stacks on mobile.
 */
export function StickySplit({ tone = 'white', side = 'left', label, heading, body, note, cta, ctaHref = '/spaces', items }: StickySplitProps) {
  return (
    <section data-tone={tone} style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
      <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:grid;grid-template-columns:var(--split);gap:var(--stack) var(--splitgap);align-items:start')}>
        <div style={sx(`order:${side === 'right' ? 'var(--flipp)' : '0'};position:var(--stickpos);top:128px;align-self:start;display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0`)}>
          <Eyebrow>{label}</Eyebrow>
          <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}>{heading}</h2>
          <p data-reveal="fade" data-delay="400" style={sx('margin:0;max-width:460px;font-size:var(--blg);font-weight:300;line-height:1.5;letter-spacing:-0.02em;color:var(--s-fg);text-wrap:pretty')}>{body}</p>
          {note ? <p style={sx('margin:0;max-width:460px;font-size:var(--bsm);line-height:1.45;color:var(--s-sub)')}>{note}</p> : null}
          {cta ? <PrimaryButton href={ctaHref} data-reveal="up" data-delay="500">{cta}</PrimaryButton> : null}
        </div>
        <div style={sx('display:flex;flex-direction:column;gap:var(--stack);min-width:0')}>
          {items.map((it, i) => (
            <figure key={it.t} style={sx('margin:0;display:flex;flex-direction:column;gap:16px;min-width:0')}>
              <div data-reveal="block" data-delay="100" style={sx(`background:#E0F3EF;overflow:hidden;position:relative;aspect-ratio:${it.ar};max-width:${it.mw ?? 'none'};border-radius:16px;display:flex;align-items:flex-end`)}>
                <Pic {...it.pic} sizes="(max-width: 759px) 100vw, 720px" />
              </div>
              <figcaption style={sx('display:flex;gap:16px;align-items:flex-start;padding-bottom:20px;border-bottom:1px solid var(--s-line)')}>
                <span style={sx('flex:none;padding-top:4px;font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>{pad2(i)}</span>
                <span style={sx('display:flex;flex-direction:column;gap:6px;min-width:0')}>
                  <span style={sx('font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:var(--s-fg)')}>{it.t}</span>
                  <span style={sx('font-size:var(--bsm);line-height:1.45;color:var(--s-sub)')}>{it.d}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
