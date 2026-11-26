import Link from 'next/link';
import { FaqList } from '@/components/sections/FaqList';
import { PageHero } from '@/components/sections/PageHero';
import { ChevronIcon, PrimaryButton, TextLink } from '@/components/ui/Buttons';
import { Badge, Eyebrow, TickIcon } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import type { PicSpec } from '@/components/ui/Pic';
import { AMENITIES, OTHER_SPACES, SPACES, pad2 } from '@/data/site';
import { pageMetadata } from '@/lib/seo';
import { sx } from '@/lib/sx';

export const metadata = pageMetadata({
  title: 'Office spaces in Dubai',
  description: 'Explore flexible office configurations across Dubai, from compact private offices to larger team environments and meeting rooms.',
  path: '/spaces',
});

// Per-space presentation, in the same order as SPACES.
const ROWS: Array<{ ratio: string; bg: string; pic: PicSpec; fit: string[] }> = [
  { ratio: '4/3', bg: '#fff', pic: { pid: 'spaces-14', mode: 'inset' }, fit: ['Independent professionals', 'Small teams'] },
  { ratio: '5/4', bg: '#E0F3EF', pic: { pid: 'spaces-15', mode: 'inset' }, fit: ['Growing teams', 'Collaborative and independent work'] },
  { ratio: '3/2', bg: '#FCEEF1', pic: { icon: 'desks' }, fit: ['Bigger teams', 'Multiple departments'] },
  { ratio: '4/3', bg: '#C4E6E1', pic: { pid: 'spaces-17', mode: 'inset' }, fit: ['Client discussions and presentations', 'Team meetings'] },
];

export default function SpacesPage() {
  const total = String(SPACES.length).padStart(2, '0');
  return (
    <>
      <PageHero tone="soft" badge="Spaces" title="Find a workspace that fits your team." lead="Explore flexible office configurations across Dubai, from compact private offices to larger team environments." cta="Find your space" ctaHref="/find-a-space" cta2="Book a tour" cta2Href="/find-a-space?intent=tour" pid="spaces-01" />

      <section data-tone="warm" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:var(--stack)')}>
          <div style={sx('display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:20px 48px')}>
            <div style={sx('flex:1 1 420px;display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
              <Eyebrow>Office options</Eyebrow>
              <h2 data-reveal="words" style={sx('margin:0;max-width:640px;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}>A workspace for every stage of your business.</h2>
            </div>
            <p data-reveal="fade" data-delay="400" style={sx('flex:0 1 360px;margin:0;font-size:var(--blg);font-weight:300;line-height:1.45;letter-spacing:-0.02em;color:var(--s-fg)')}>Compare the four space types below, then enquire with your preferred option already selected.</p>
          </div>
          {SPACES.map((s, i) => {
            const r = ROWS[i];
            return (
              <article key={s.slug} data-stack-card="" style={sx(`position:var(--stickpos);top:calc(104px + ${i * 14}px);display:grid;grid-template-columns:var(--split);gap:var(--stack) var(--splitgap);align-items:center;padding:clamp(16px,3vw,40px);border-radius:20px;background:${r.bg};border:1px solid rgba(25,81,94,.16)`)}>
                <div data-reveal="block" data-delay="200" style={sx(`background:#E0F3EF;overflow:hidden;position:relative;order:${i % 2 ? 'var(--flipp)' : '0'};aspect-ratio:${r.ratio};border-radius:16px;display:flex;align-items:flex-end;min-width:0`)}>
                  <Pic {...r.pic} />
                </div>
                <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:20px;min-width:0')}>
                  <span style={sx('font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>{pad2(i)} / {total}</span>
                  <h3 data-reveal="words" style={sx('margin:0;font-size:var(--h3);font-weight:400;line-height:1.15;letter-spacing:-0.02em;color:var(--s-fg)')}>{s.name}</h3>
                  <p data-reveal="fade" data-delay="300" style={sx('margin:0;max-width:460px;font-size:var(--blg);font-weight:300;line-height:1.5;letter-spacing:-0.02em;color:var(--s-fg)')}>{s.copy}</p>
                  <ul data-reveal="fade" data-delay="400" style={sx('list-style:none;margin:0;padding:0;width:100%;max-width:460px;display:flex;flex-direction:column;border-top:1px solid var(--s-line)')}>
                    {r.fit.map((f) => (
                      <li key={f} style={sx('display:flex;align-items:center;gap:14px;padding:12px 0;border-bottom:1px solid var(--s-line)')}><TickIcon /><span style={sx('font-size:var(--bsm);line-height:1.4;color:var(--s-fg)')}>{f}</span></li>
                    ))}
                  </ul>
                  <div data-reveal="up" data-delay="500" style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px')}>
                    <PrimaryButton href={`/find-a-space?space=${s.slug}`}>Enquire about this space</PrimaryButton>
                    <TextLink href={`/find-a-space?intent=tour&space=${s.slug}`}>Book a tour</TextLink>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section data-tone="white" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:0 var(--pad);display:grid;grid-template-columns:var(--split);gap:var(--stack) var(--splitgap);align-items:start')}>
          <div style={sx('display:flex;flex-direction:column;gap:var(--hg);min-width:0')}>
            <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>Other workspace enquiries</h2>
            <p data-reveal="fade" data-delay="400" style={sx('margin:0;max-width:420px;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:#212529;text-wrap:pretty')}>Coworking, executive suites and virtual offices are also advertised by Xavier. Contact the team to confirm current packages and availability.</p>
          </div>
          <div style={sx('display:flex;flex-direction:column;border-top:1px solid rgba(25,81,94,.14);min-width:0')}>
            {OTHER_SPACES.map((o, i) => (
              <Link key={o.slug} data-link="1" data-reveal="rise" data-delay={200 + i * 100} href={`/find-a-space?space=${o.slug}`} style={sx('display:flex;justify-content:space-between;align-items:center;gap:24px;padding:22px 0;border-bottom:1px solid rgba(25,81,94,.14);color:#1B1117')}>
                <span style={sx('font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em')}>{o.name}</span>
                <span style={sx('flex:none;display:inline-flex;align-items:center;gap:6px;font-size:var(--btn);font-weight:500;color:#19515E')}>Enquire<ChevronIcon /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section data-tone="mute" style={sx('background:var(--s-bg);padding:0 var(--gut)')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:var(--sec) var(--pad);border-left:1px solid var(--s-line);border-right:1px solid var(--s-line);display:flex;flex-direction:column;gap:var(--stack)')}>
          <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg)')}>
            <Badge edge="line">Amenities</Badge>
            <h2 data-reveal="words" style={sx('margin:0;max-width:640px;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}>Everything you need for a productive workday.</h2>
          </div>
          <div style={sx('display:grid;grid-template-columns:var(--c4);gap:16px')}>
            {AMENITIES.map((a, i) => (
              <div key={a.name} data-reveal="rise" data-delay={200 + i * 100} style={sx('background:#fff;border-radius:20px;padding:24px;display:flex;flex-direction:column;gap:8px;min-height:150px;min-width:0')}>
                <span style={sx('font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:#1B1117')}>{a.name}</span>
                <span style={sx('font-size:var(--bsm);line-height:1.4;color:#60565C')}>{a.copy}</span>
              </div>
            ))}
          </div>
          <p data-reveal="fade" data-delay="400" style={sx('margin:0;max-width:520px;font-size:var(--bsm);line-height:1.4;color:var(--s-sub)')}>Cleaning and parking are also advertised. Confirm what is available at your chosen centre, including office access hours.</p>
        </div>
      </section>

      <section data-tone="blush" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:0 var(--pad);display:grid;grid-template-columns:var(--faqcols);gap:var(--stack) 64px;align-items:start')}>
          <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
            <Badge variant="dark">FAQ</Badge>
            <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>Frequently asked questions</h2>
          </div>
          <FaqList />
        </div>
      </section>
    </>
  );
}
