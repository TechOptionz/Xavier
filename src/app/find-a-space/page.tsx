import { EnquiryBand } from '@/components/sections/EnquiryBand';
import { TextLink } from '@/components/ui/Buttons';
import { Badge } from '@/components/ui/Labels';
import { pageMetadata } from '@/lib/seo';
import { firstParam } from '@/lib/params';
import type { SearchParams } from '@/lib/params';
import { sx } from '@/lib/sx';

export const metadata = pageMetadata({
  title: 'Find a space or book a tour',
  description: 'Share your workspace requirements, request a tour of a Xavier business centre in Dubai or enquire about an office.',
  path: '/find-a-space',
});

const STEPS = [
  { title: 'Explore your options', desc: 'Browse office sizes and locations.' },
  { title: 'Talk to our team', desc: 'Share your workspace requirements or request a visit.' },
  { title: 'Find your fit', desc: 'Discuss availability and suitable arrangements with Xavier.' },
];

export default async function FindASpacePage({ searchParams }: { searchParams: SearchParams }) {
  const q = await searchParams;
  return (
    <>
      <EnquiryBand tone="mute" hero badge="Find a space" title="Find your ideal workspace." lead="Share your requirements, request a tour or enquire about an office." intent={firstParam(q.intent)} location={firstParam(q.location)} space={firstParam(q.space)} />
      <section data-tone="white" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:grid;grid-template-columns:var(--split);gap:var(--stack) var(--splitgap);align-items:start')}>
          <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
            <Badge variant="dark">How to get started</Badge>
            <h2 data-reveal="words" style={sx('margin:0;max-width:480px;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>Your next workspace starts here.</h2>
            <div style={sx('display:flex;flex-wrap:wrap;gap:10px 28px;padding-top:8px')}>
              <TextLink href="/spaces" color="#19515E">Explore our spaces</TextLink>
              <TextLink href="/locations" color="#19515E">View all locations</TextLink>
            </div>
          </div>
          <ol style={sx('list-style:none;margin:0;padding:0;display:flex;flex-direction:column;min-width:0;border-bottom:1px solid rgba(25,81,94,.14)')}>
            {STEPS.map((s, i) => (
              <li key={s.title} data-reveal="rise" data-delay={200 + i * 100} style={sx('display:flex;align-items:flex-start;gap:clamp(16px,2.4vw,32px);padding:clamp(20px,2.2vw,28px) 0;border-top:1px solid rgba(25,81,94,.14)')}>
                <span aria-hidden="true" style={sx('flex:none;min-width:2ch;padding-top:.35em;font-size:var(--bsm);font-weight:500;line-height:1.2;font-variant-numeric:tabular-nums;color:#19515E')}>{String(i + 1).padStart(2, '0')}</span>
                <span style={sx('display:flex;flex-direction:column;gap:8px;min-width:0')}>
                  <span style={sx('font-size:var(--h4);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:#1B1117')}>{s.title}</span>
                  <span style={sx('max-width:420px;font-size:var(--blg);line-height:1.45;color:#60565C')}>{s.desc}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
