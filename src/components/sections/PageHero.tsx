import Link from 'next/link';
import { EnterWords } from '@/components/animations/EnterWords';
import { ArrowIcon, OutlineButton, PrimaryButton } from '@/components/ui/Buttons';
import { Pic } from '@/components/ui/Pic';
import type { PicSpec } from '@/components/ui/Pic';
import { LOCATIONS, SERVICES } from '@/data/site';
import type { Tone } from '@/data/services';
import { sx } from '@/lib/sx';

interface PageHeroProps {
  tone?: Tone;
  /** Places the media on the left on desktop. */
  flip?: boolean;
  badge: string;
  crumb?: string;
  crumbHref?: string;
  title: string;
  lead: string;
  cta?: string;
  ctaHref?: string;
  cta2?: string;
  cta2Href?: string;
  /** Single photograph by placement id. */
  pid?: string;
  /** Single photograph by three-digit file prefix (service pages). */
  file?: string;
  /** Row of location photographs linking to each centre. */
  strip?: boolean;
  /** Mosaic of service photographs linking to each service. */
  cluster?: boolean;
  /** 3:2 frame capped at 600px, for photographs too small for the full-height frame. */
  compact?: boolean;
}

/** Service shown in the tall lead tile of the services mosaic. */
const LEAD_SERVICE = 'corporate';

/** Inner-page hero: breadcrumb, H1, lead, calls to action and one of four media treatments. */
export function PageHero({ tone = 'soft', flip = false, badge, crumb, crumbHref = '/', title, lead, cta, ctaHref = '/find-a-space', cta2, cta2Href = '/find-a-space?intent=tour', pid, file, strip = false, cluster = false, compact = false }: PageHeroProps) {
  const hasMedia = !!(pid || file || strip || cluster);
  const pic: PicSpec = pid ? { pid } : { file };
  const tiles = LOCATIONS.map((l, i) => ({ name: l.name, href: `/locations/${l.slug}`, pic: { pid: `locations-0${i + 1}` } as PicSpec }));

  return (
    <section data-tone={tone} style={sx('background:var(--s-bg);padding:0 var(--gut)')}>
      <div style={sx(`max-width:var(--maxw);margin:0 auto;padding:var(--herot2) var(--pad) var(--herob2);border-left:1px solid var(--s-line);border-right:1px solid var(--s-line);display:grid;grid-template-columns:${hasMedia ? 'var(--split)' : 'minmax(0,1fr)'};gap:var(--stack) 64px;align-items:center`)}>
        <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:28px;min-width:0;max-width:760px')}>
          <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:16px')}>
            <nav data-enter="fade" data-delay="100" aria-label="Breadcrumb" style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>
              <span style={sx('width:28px;height:1px;background:#F3385F')} />
              <Link href="/" className="hv-fg" style={sx('color:var(--s-sub)')}>Home</Link>
              {crumb ? (
                <>
                  <span aria-hidden="true">/</span>
                  <Link href={crumbHref} className="hv-fg" style={sx('color:var(--s-sub)')}>{crumb}</Link>
                </>
              ) : null}
              <span aria-hidden="true">/</span>
              <span aria-current="page" style={sx('color:var(--s-fg)')}>{badge}</span>
            </nav>
            <h1 style={sx('margin:0;font-size:var(--h1s);font-weight:400;line-height:1.06;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}><EnterWords text={title} /></h1>
            <p data-enter="fade" data-delay="400" style={sx('margin:0;max-width:520px;font-size:var(--blg);font-weight:300;line-height:1.45;letter-spacing:-0.02em;color:var(--s-fg);text-wrap:pretty')}>{lead}</p>
          </div>
          {cta ? (
            <div data-enter="up" data-delay="500" style={sx('display:flex;flex-wrap:wrap;gap:12px;width:var(--btnw)')}>
              <PrimaryButton href={ctaHref} block>{cta}</PrimaryButton>
              {cta2 ? <OutlineButton href={cta2Href}>{cta2}</OutlineButton> : null}
            </div>
          ) : null}
        </div>
        {hasMedia ? (
          <div data-enter="fade" data-delay="300" style={sx(`order:${flip ? 'var(--flipo)' : '0'};min-width:0`)}>
            {!strip && !cluster ? (
              <div style={sx(`position:relative;height:${compact ? 'auto' : 'var(--heroph)'};aspect-ratio:${compact ? '3/2' : 'auto'};max-width:${compact ? '600px' : 'none'};margin:0 auto;border-radius:16px;overflow:hidden;background:#E0F3EF;box-shadow:inset 0 0 0 1px var(--s-line)`)}>
                <Pic {...pic} preload sizes="(max-width: 759px) 100vw, (max-width: 1199px) 75vw, 960px" />
              </div>
            ) : null}
            {strip ? (
              <div style={sx('display:flex;gap:8px;height:var(--striph);overflow-x:auto')}>
                {tiles.map((t) => (
                  <Link key={t.href} href={t.href} aria-label={t.name} style={sx('flex:1 0 var(--stripw);position:relative;border-radius:12px;overflow:hidden;background:#E0F3EF')}>
                    <Pic {...t.pic} sizes="(max-width: 759px) 128px, 120px" />
                  </Link>
                ))}
              </div>
            ) : null}
            {cluster ? (
              <div className="sv-mosaic">
                {SERVICES.map((s) => {
                  const lead = s.slug === LEAD_SERVICE;
                  return (
                    // Landscape photographs cropped into portrait tiles: `sizes` follows the tile height (x1.5).
                    <Link key={s.slug} href={`/services/${s.slug}`} className="sv-tile" data-lead={lead ? '1' : undefined}>
                      <Pic file={s.photo} alt="" preload={lead} sizes={lead ? '(max-width: 759px) 100vw, 960px' : '(max-width: 759px) 50vw, 480px'} />
                      <span aria-hidden="true" className="sv-shade" />
                      <span className="sv-label">
                        <span className="sv-name">{s.name}</span>
                        <span aria-hidden="true" className="sv-go"><ArrowIcon /></span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
