import { LocGrid } from '@/components/locations/LocGrid';
import { HScroll } from '@/components/sections/HScroll';
import { PageHero } from '@/components/sections/PageHero';
import { Eyebrow } from '@/components/ui/Labels';
import { pageMetadata } from '@/lib/seo';
import { sx } from '@/lib/sx';

export const metadata = pageMetadata({
  title: 'Business centre locations in Dubai',
  description: "Choose from Xavier's five advertised business centres in key commercial areas of Dubai: Al Muteena, Alsaqar Business Tower, Ibn Battuta Gate, Al Khabeesi and Al Mashriq.",
  path: '/locations',
});

export default function LocationsPage() {
  return (
    <>
      <PageHero tone="mute" flip badge="Locations" title="Explore our Dubai locations." lead="Choose from Xavier's advertised business centres in key commercial areas." cta="Find your space" ctaHref="/find-a-space" cta2="Book a tour" cta2Href="/find-a-space?intent=tour" strip />

      <HScroll kind="locations" tone="white" label="Find us" heading="Your business, connected to Dubai." cta="Find your space" ctaHref="/find-a-space" />

      <section data-tone="warm" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:var(--stack)')}>
          <div style={sx('display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:20px 48px')}>
            <div style={sx('flex:1 1 420px;display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
              <Eyebrow>All locations</Eyebrow>
              <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}>Every centre at a glance.</h2>
            </div>
            <p data-reveal="fade" data-delay="400" style={sx('flex:0 1 360px;margin:0;font-size:var(--blg);font-weight:300;line-height:1.45;letter-spacing:-0.02em;color:var(--s-fg)')}>Explore Xavier&apos;s five advertised locations and find a workspace in an area that suits your team.</p>
          </div>
          <LocGrid variant="list" />
        </div>
      </section>
    </>
  );
}
