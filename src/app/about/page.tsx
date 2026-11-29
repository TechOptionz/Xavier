import Image from 'next/image';
import { LocGrid } from '@/components/locations/LocGrid';
import { Amenities } from '@/components/sections/Amenities';
import { PageHero } from '@/components/sections/PageHero';
import { StickySplit } from '@/components/sections/StickySplit';
import type { StickyItem } from '@/components/sections/StickySplit';
import { Badge } from '@/components/ui/Labels';
import { IMAGE_QUALITY } from '@/components/ui/Pic';
import { FILES } from '@/data/images';
import { pageMetadata } from '@/lib/seo';
import { sx } from '@/lib/sx';

export const metadata = pageMetadata({
  title: 'About Xavier',
  description: 'Xavier Business Centre began operating in July 2021 and has since expanded across multiple Dubai locations, offering flexible workspaces and business support.',
  path: '/about',
});

const APPROACH: StickyItem[] = [
  // Every frame is full-width and photograph-filled. The reception photograph is a wide panorama
  // (770x279), so it leads as a banner; the rest share one 3:2 format.
  { pic: { pid: 'about-05' }, ar: '5/2', t: 'Reception', d: '' },
  { pic: { pid: 'about-06', pos: '50% 62%' }, ar: '3/2', t: 'Corridor', d: '' },
  { pic: { pid: 'about-07' }, ar: '3/2', t: 'Private office', d: '' },
  { pic: { pid: 'about-08' }, ar: '3/2', t: 'Shared office', d: '' },
  { pic: { pid: 'about-09' }, ar: '3/2', t: 'Meeting room', d: '' },
];

// Photo strip: uniform 3:2 tiles (stock photographs, none repeated from the section above).
const STRIP = ['166', '168', '167', '169', '170', '171'];

export default function AboutPage() {
  return (
    <>
      <PageHero tone="mute" flip badge="About Xavier" title="Flexible spaces for ambitious businesses." lead="Xavier Business Centre began operating in July 2021 with the goal of making business more enjoyable for entrepreneurs. It has since expanded across multiple Dubai locations." cta="Book a tour" ctaHref="/find-a-space?intent=tour" pid="about-01" />

      <StickySplit
        tone="white"
        side="left"
        label="Our approach"
        heading="Built around the way you work."
        body="Our approach brings adaptable workspace options and practical business support together. Whether you work independently or manage a growing team, explore a setting suited to your needs."
        cta="Explore our spaces"
        ctaHref="/spaces"
        items={APPROACH}
      />

      <section data-tone="deep" style={sx('background:var(--s-bg);padding:0 var(--gut);overflow:hidden')}>
        <div style={sx('max-width:var(--maxw);margin:0 auto;padding:var(--sech) 0 var(--sech) var(--pad);border-left:1px solid var(--s-line);border-right:1px solid var(--s-line)')}>
          <div data-reveal="fade" style={sx('display:flex;gap:16px;height:var(--striph2);margin-right:calc(-1 * var(--gut) - 120px)')}>
            {STRIP.map((id) => {
              const f = FILES[id];
              return <Image key={id} src={f.src} alt={f.alt} width={f.w} height={f.h} sizes="360px" quality={IMAGE_QUALITY} loading="lazy" style={sx('flex:none;height:100%;width:auto;aspect-ratio:3/2;object-fit:cover;border-radius:12px;display:block')} />;
            })}
          </div>
        </div>
      </section>

      <Amenities tone="soft" />

      <section data-tone="warm" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:var(--stack)')}>
          <div style={sx('display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px 48px')}>
            <div style={sx('flex:1 1 420px;display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
              <Badge variant="dark">Locations</Badge>
              <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>Explore our Dubai locations.</h2>
            </div>
            <p data-reveal="fade" data-delay="400" style={sx('flex:0 1 360px;margin:0;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:#212529')}>Choose from Xavier&apos;s advertised business centres in key commercial areas.</p>
          </div>
          <LocGrid variant="list" />
        </div>
      </section>
    </>
  );
}
