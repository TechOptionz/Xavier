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
        <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:var(--stack)')}>
          <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg)')}>
            <Badge variant="dark">How to get started</Badge>
            <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>Your next workspace starts here.</h2>
          </div>
          <ol style={sx('list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:28px 48px')}>
            {STEPS.map((s, i) => (
              <li key={s.title} data-reveal="rise" data-delay={200 + i * 100} style={sx(`display:flex;flex-direction:column;gap:8px;padding-top:24px;border-top:3px solid ${i === 0 ? '#F3385F' : 'rgba(25,81,94,.12)'}`)}>
                <span style={sx('font-size:var(--tmd);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:#1B1117')}>{s.title}</span>
                <span style={sx('font-size:var(--bsm);line-height:1.4;color:#60565C')}>{s.desc}</span>
              </li>
            ))}
          </ol>
          <div style={sx('display:flex;flex-wrap:wrap;gap:10px 28px')}>
            <TextLink href="/spaces" color="#19515E">Explore our spaces</TextLink>
            <TextLink href="/locations" color="#19515E">View all locations</TextLink>
          </div>
        </div>
      </section>
    </>
  );
}
