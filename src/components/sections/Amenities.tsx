import { Badge } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import { AMENITIES } from '@/data/site';
import type { Tone } from '@/data/services';
import { sx } from '@/lib/sx';

/** Amenities split: reception photograph beside the four amenity entries. */
export function Amenities({ tone = 'mute', heading = 'Everything you need for a productive workday.' }: { tone?: Tone; heading?: string }) {
  return (
    <section data-tone={tone} style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
      <div style={sx('max-width:1280px;margin:0 auto;padding:0 var(--pad);display:grid;grid-template-columns:var(--split);gap:var(--splitgap);align-items:center')}>
        <div data-reveal="fade" style={sx('background:#E0F3EF;overflow:hidden;position:relative;aspect-ratio:5/4;border-radius:12px;display:flex;align-items:flex-end;min-width:0')}>
          <Pic pid="home-41" mode="inset" cap="Reception" />
        </div>
        <div style={sx('display:flex;flex-direction:column;gap:var(--stack);min-width:0')}>
          <div style={sx('display:flex;flex-direction:column;gap:var(--hg);align-items:flex-start')}>
            <Badge variant="dark">Amenities</Badge>
            <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>{heading}</h2>
          </div>
          <div style={sx('display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:0 32px')}>
            {AMENITIES.map((a, i) => (
              <div key={a.name} data-reveal="rise" data-delay={200 + i * 100} style={sx('padding:20px 0 24px;border-top:1px solid rgba(25,81,94,.14);display:flex;flex-direction:column;gap:8px')}>
                <span style={sx('display:flex;align-items:center;gap:10px;font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:#1B1117')}><span style={sx('flex:none;width:6px;height:6px;border-radius:50%;background:#19515E')} />{a.name}</span>
                <span style={sx('font-size:var(--bsm);line-height:1.4;color:#60565C;padding-left:16px')}>{a.copy}</span>
              </div>
            ))}
          </div>
          <p data-reveal="fade" data-delay="400" style={sx('margin:0;font-size:var(--bsm);line-height:1.4;color:#60565C;max-width:480px')}>Cleaning and parking are also advertised. Confirm what is available at your chosen centre.</p>
        </div>
      </div>
    </section>
  );
}
