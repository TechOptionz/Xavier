import { Coffee, Presentation, Printer, Sparkles, SquareParking, Wifi } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/Labels';
import { AMENITIES, pad2 } from '@/data/site';
import type { Tone } from '@/data/services';
import { sx } from '@/lib/sx';

/** Lucide glyph per amenity `icon` key (data/site.ts). */
const GLYPHS: Record<string, LucideIcon> = {
  wifi: Wifi,
  meeting: Presentation,
  cup: Coffee,
  printer: Printer,
  clean: Sparkles,
  parking: SquareParking,
};

const H2 = 'margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance';
const CARD = 'position:relative;overflow:hidden;min-width:0;min-height:calc(230px * var(--mh));padding:var(--cardpad);border-radius:20px;background:#fff;border:1px solid rgba(25,81,94,.1);display:flex;flex-direction:column;gap:10px;transition:border-color .35s,box-shadow .35s';
const TILE = 'flex:none;width:56px;height:56px;border-radius:14px;background:#19515E;color:#58CBC0;display:flex;align-items:center;justify-content:center;transition:background .35s,color .35s,transform .35s';

/** Amenities: heading row above a grid of icon cards, one per amenity. */
export function Amenities({ tone = 'mute', heading = 'Everything you need for a productive workday.', note = 'Facilities can vary by centre. Confirm what is available at your chosen centre.' }: { tone?: Tone; heading?: string; note?: string }) {
  return (
    <section data-tone={tone} style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
      <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:var(--stack)')}>
        <div style={sx('display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px 48px')}>
          <div style={sx('flex:1 1 420px;display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
            <Badge variant="dark">Amenities</Badge>
            <h2 data-reveal="words" style={sx(`${H2};max-width:640px`)}>{heading}</h2>
          </div>
          <p data-reveal="fade" data-delay="400" style={sx('flex:0 1 360px;margin:0;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:#212529')}>The facilities Xavier advertises across its business centres, so your team can focus on the work.</p>
        </div>
        <div style={sx('display:grid;grid-template-columns:var(--c3);gap:16px')}>
          {AMENITIES.map((a, i) => {
            const Glyph = GLYPHS[a.icon] ?? Sparkles;
            return (
              <div key={a.name} className="am-card" data-reveal="rise" data-delay={200 + i * 80} style={sx(CARD)}>
                <Glyph aria-hidden="true" className="am-ghost" size={150} strokeWidth={1} style={sx('position:absolute;right:-28px;bottom:-34px;color:#19515E;opacity:.05;pointer-events:none;transition:opacity .35s')} />
                <div style={sx('display:flex;justify-content:space-between;align-items:flex-start')}>
                  <span className="am-tile" style={sx(TILE)}><Glyph aria-hidden="true" size={26} strokeWidth={1.5} /></span>
                  <span aria-hidden="true" style={sx('font-size:var(--cap);font-weight:500;letter-spacing:.04em;color:rgba(25,81,94,.5)')}>{pad2(i)}</span>
                </div>
                <span style={sx('margin-top:auto;padding-top:28px;font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:#1B1117')}>{a.name}</span>
                <span style={sx('position:relative;font-size:var(--bsm);line-height:1.45;color:#60565C;max-width:280px')}>{a.copy}</span>
              </div>
            );
          })}
        </div>
        <p data-reveal="fade" data-delay="400" style={sx('margin:0;font-size:var(--bsm);line-height:1.4;color:#60565C;max-width:480px')}>{note}</p>
      </div>
    </section>
  );
}
