import { EnterWords } from '@/components/animations/EnterWords';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { Badge } from '@/components/ui/Labels';
import { SITE } from '@/data/site';
import type { Tone } from '@/data/services';
import { sx } from '@/lib/sx';

const ROW = 'display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 24px;padding:16px 0;border-bottom:1px solid var(--s-line)';
const KEY = 'font-size:var(--blg);font-weight:500;letter-spacing:-0.02em;color:var(--s-fg)';
const VAL = 'font-size:var(--blg);color:var(--s-link)';

interface EnquiryBandProps {
  tone?: Tone;
  /** Renders the title as the page H1 with hero spacing (contact and find-a-space pages). */
  hero?: boolean;
  badge?: string;
  title?: string;
  lead?: string;
  intent?: string;
  location?: string;
  space?: string;
}

/** Enquiry band: direct contact details beside the enquiry form. */
export function EnquiryBand({ tone = 'soft', hero = false, badge = 'Enquire', title = 'Discuss your requirements.', lead = 'Tell us what your business needs and our team can help you explore the available options.', intent, location, space }: EnquiryBandProps) {
  // As the page hero the band is on screen at first paint, so it uses the CSS entrance (data-enter);
  // further down a page it uses the scroll reveal (data-reveal). Timings are identical.
  const rv = (type: string, delay: number) => ({ [hero ? 'data-enter' : 'data-reveal']: type, 'data-delay': delay });
  // Keeps the heading outline sequential: H1 > H2 as a hero, H2 > H3 as a section.
  const Sub = hero ? 'h2' : 'h3';
  return (
    <section data-tone={tone} id="enquire" style={sx('background:var(--s-bg);padding:0 var(--gut);scroll-margin-top:84px')}>
      <div style={sx('max-width:var(--maxw);margin:0 auto;padding:var(--sec) var(--pad);border-left:1px solid var(--s-line);border-right:1px solid var(--s-line)')}>
        {hero ? <div style={sx('height:calc(var(--heroti) - var(--sec))')} /> : null}
        <div style={sx('display:grid;grid-template-columns:var(--bandcols);gap:var(--stack) var(--splitgap);align-items:start')}>
          <div style={sx('display:flex;flex-direction:column;gap:40px;min-width:0')}>
            <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg)')}>
              <Badge edge="line" {...rv('fade', 100)}>{badge}</Badge>
              {hero ? (
                <h1 style={sx('margin:0;font-size:var(--h1);font-weight:400;line-height:1.05;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}><EnterWords text={title} /></h1>
              ) : (
                <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}>{title}</h2>
              )}
              <p {...rv('fade', 400)} style={sx('margin:0;max-width:420px;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:var(--s-fg);text-wrap:pretty')}>{lead}</p>
            </div>
            <div {...rv('fade', 500)} style={sx('display:flex;flex-direction:column;gap:6px;max-width:460px')}>
              <Sub style={sx('margin:0 0 12px;font-size:var(--h4);font-weight:400;line-height:1.2;letter-spacing:-0.02em;color:var(--s-fg)')}>Contact Xavier directly</Sub>
              <div style={sx(ROW)}><span style={sx(KEY)}>Email</span><a href={`mailto:${SITE.email}`} style={sx(VAL)}>{SITE.email}</a></div>
              <div style={sx(ROW)}><span style={sx(KEY)}>Phone</span><a href={SITE.phoneHref} style={sx(VAL)}>{SITE.phoneLabel}</a></div>
              <div style={sx(ROW)}><span style={sx(KEY)}>WhatsApp</span><a href={SITE.whatsappHref} target="_blank" rel="noopener" style={sx(VAL)}>{SITE.whatsappLabel}</a></div>
              <div style={sx(ROW)}><span style={sx(KEY)}>Location</span><span style={sx('font-size:var(--blg);font-weight:300;color:var(--s-fg)')}>Dubai, United Arab Emirates</span></div>
            </div>
          </div>
          <div {...rv('block', 200)} style={sx('min-width:0')}>
            <EnquiryForm key={`${intent ?? ''}|${location ?? ''}|${space ?? ''}`} intent={intent} location={location} space={space} />
          </div>
        </div>
      </div>
    </section>
  );
}
