import Link from 'next/link';
import { ArrowIcon } from '@/components/ui/Buttons';
import { Pic } from '@/components/ui/Pic';
import type { PicSpec } from '@/components/ui/Pic';
import { SPACES } from '@/data/site';
import type { Space } from '@/data/site';
import { sx } from '@/lib/sx';

// Photograph (or pictogram, where no approved photograph exists) for each space card, in order.
const SPACE_PICS: PicSpec[] = [{ pid: 'home-05' }, { pid: 'home-06' }, { pid: 'spaces-16' }, { pid: 'home-08', pos: '50% 45%', ar: '278/156' }];

// Scroll-drift depth per card (multiplies the .sp-col travel), so the row settles at different speeds.
const DRIFT = [1, 2.2, 0.5, 1.6];

const CARD = 'height:100%;padding:10px;border-radius:16px;background:#fff;border:1px solid rgba(25,81,94,.14);display:flex;flex-direction:column;color:#1B1117';

export interface StaggerCard {
  key: string;
  title: string;
  copy: string;
  pic: PicSpec;
  /** Makes the whole card a link and shows the arrow. */
  href?: string;
}

/**
 * The staggered four-up card row: photograph or pictogram on top, numbered chip, title and copy.
 * The column carries the stagger offset and the scroll drift (.sp-col reads --p from the nearest
 * [data-track="view"] ancestor); the card inside keeps the reveal, so the two transforms never collide.
 */
export function StaggerCards({ items, gap = 24, delay = 400 }: { items: StaggerCard[]; gap?: number; delay?: number }) {
  return (
    <div style={sx(`width:100%;display:grid;grid-template-columns:var(--c4);gap:${gap}px;align-items:start`)}>
      {items.map((it, i) => {
        const body = (
          <>
            <span className="sp-media" style={sx('display:block;position:relative;width:100%;aspect-ratio:16/10;border-radius:10px;overflow:hidden;background:#E0F3EF')}>
              <Pic {...it.pic} sizes="(max-width: 759px) 100vw, (max-width: 1199px) 50vw, 340px" />
              <span aria-hidden="true" style={sx('position:absolute;left:10px;top:10px;padding:5px 9px;border-radius:999px;background:rgba(255,255,255,.92);font-size:var(--cap);font-weight:500;line-height:1;letter-spacing:.02em;color:#19515E')}>{String(i + 1).padStart(2, '0')}</span>
            </span>
            <span style={sx('display:flex;flex-direction:column;gap:8px;padding:18px 12px 16px')}>
              <span style={sx('display:flex;align-items:center;justify-content:space-between;gap:12px')}>
                <span style={sx('font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em')}>{it.title}</span>
                {it.href ? <span aria-hidden="true" className="sp-go" style={sx('flex:none;width:32px;height:32px;border-radius:50%;border:1px solid rgba(25,81,94,.24);display:flex;align-items:center;justify-content:center;color:#19515E')}><ArrowIcon /></span> : null}
              </span>
              <span style={sx('font-size:var(--bsm);line-height:1.4;color:#60565C;text-wrap:pretty')}>{it.copy}</span>
            </span>
          </>
        );
        return (
          <div key={it.key} className="sp-col" style={sx(`margin-top:var(--o${(i % 4) + 1});--k:${DRIFT[i % 4]};min-width:0`)}>
            {it.href
              ? <Link data-reveal="tall" data-delay={delay + i * 100} href={it.href} className="sp-card" style={sx(CARD)}>{body}</Link>
              : <div data-reveal="tall" data-delay={delay + i * 100} className="sp-card" style={sx(CARD)}>{body}</div>}
          </div>
        );
      })}
    </div>
  );
}

/** The four space types as staggered cards; `href` builds each card's destination. */
export function SpaceCards({ href }: { href: (s: Space) => string }) {
  return <StaggerCards items={SPACES.map((s, i) => ({ key: s.slug, title: s.name, copy: s.copy, pic: SPACE_PICS[i], href: href(s) }))} />;
}
