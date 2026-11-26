import Link from 'next/link';
import { ChevronIcon, TextLink } from '@/components/ui/Buttons';
import { Pic } from '@/components/ui/Pic';
import { LOCATIONS, pad2 } from '@/data/site';
import type { Location } from '@/data/site';
import { sx } from '@/lib/sx';

const FRAME = 'background:#E0F3EF;overflow:hidden;position:relative;display:flex;align-items:flex-end;aspect-ratio:3/2;border-radius:12px';
const LINK_CSS = 'letter-spacing:-0.02em';

const pidFor = (index: number) => `locations-${pad2(index + 5)}`; // locations-06 … locations-10

function Copy({ l }: { l: Location }) {
  return (
    <div style={sx('display:flex;flex-direction:column;gap:10px')}>
      <h3 style={sx('margin:0;font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:#1B1117')}>{l.name}</h3>
      <p style={sx('margin:0;font-size:var(--bsm);line-height:1.3;color:#60565C')}>{l.address}</p>
      <p style={sx('margin:0;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:#212529;max-width:520px;text-wrap:pretty')}>{l.desc}</p>
    </div>
  );
}

function Links({ l }: { l: Location }) {
  return (
    <div style={sx('display:flex;flex-wrap:wrap;gap:10px 28px')}>
      <TextLink href={`/locations/${l.slug}`} color="#19515E" css={LINK_CSS}>View location</TextLink>
      <TextLink href={`/find-a-space?location=${l.slug}`} color="#19515E" css={LINK_CSS}>Enquire about this location</TextLink>
    </div>
  );
}

/** Location listing. `cards` = photo cards (home); `list` = compact rows (other pages). */
export function LocGrid({ variant = 'cards', exclude }: { variant?: 'cards' | 'list'; exclude?: string }) {
  const all = LOCATIONS.map((l, i) => ({ ...l, pid: pidFor(i) }));

  if (variant === 'list') {
    return (
      <div style={sx('border-top:1px solid rgba(25,81,94,.16)')}>
        {all.filter((l) => l.slug !== exclude).map((l) => (
          <Link key={l.slug} data-link="1" href={`/locations/${l.slug}`} style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:10px 28px;padding:16px 0;border-bottom:1px solid rgba(25,81,94,.16);color:#1B1117')}>
            <span style={sx('flex:none;position:relative;width:120px;aspect-ratio:3/2;border-radius:8px;overflow:hidden;background:#E0F3EF')}><Pic pid={l.pid} sizes="120px" /></span>
            <span style={sx('flex:1 1 200px;font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em')}>{l.name}</span>
            <span style={sx('flex:2 1 280px;font-size:var(--bsm);line-height:1.3;color:#60565C')}>{l.address}</span>
            <span style={sx('flex:none;display:inline-flex;align-items:center;gap:6px;font-size:var(--btn);font-weight:500;color:#19515E')}>View location<ChevronIcon /></span>
          </Link>
        ))}
      </div>
    );
  }

  const last = all[4];
  return (
    <div style={sx('display:grid;grid-template-columns:var(--c2);gap:56px 24px')}>
      {all.slice(0, 4).map((l, i) => (
        <article key={l.slug} data-reveal="rise" data-delay={200 + (i % 2) * 100} style={sx('display:flex;flex-direction:column;gap:24px;min-width:0')}>
          <Link href={`/locations/${l.slug}`} aria-label={l.name} style={sx(FRAME)}><Pic pid={l.pid} sizes="(max-width: 759px) 100vw, 590px" /></Link>
          <Copy l={l} />
          <Links l={l} />
        </article>
      ))}
      {last ? (
        <article data-reveal="rise" data-delay="200" style={sx('grid-column:var(--wide);display:grid;grid-template-columns:var(--split);gap:24px 48px;align-items:center;min-width:0')}>
          <Link href={`/locations/${last.slug}`} aria-label={last.name} style={sx(FRAME)}><Pic pid={last.pid} sizes="(max-width: 759px) 100vw, 590px" /></Link>
          <div style={sx('display:flex;flex-direction:column;gap:24px;min-width:0')}>
            <Copy l={last} />
            <Links l={last} />
          </div>
        </article>
      ) : null}
    </div>
  );
}
