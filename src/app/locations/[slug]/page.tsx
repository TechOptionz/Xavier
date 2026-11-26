import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LocGrid } from '@/components/locations/LocGrid';
import { EnquiryBand } from '@/components/sections/EnquiryBand';
import { PageHero } from '@/components/sections/PageHero';
import { StickySplit } from '@/components/sections/StickySplit';
import type { StickyItem } from '@/components/sections/StickySplit';
import { ChevronIcon, TextLink } from '@/components/ui/Buttons';
import { JsonLd } from '@/components/ui/JsonLd';
import { Badge } from '@/components/ui/Labels';
import { ICONS } from '@/components/ui/Pic';
import { AMENITIES, LOCATIONS, SITE, SPACES } from '@/data/site';
import { breadcrumbJsonLd, locationJsonLd, pageMetadata } from '@/lib/seo';
import { sx } from '@/lib/sx';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LOCATIONS.map((l) => ({ slug: l.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const l = LOCATIONS.find((x) => x.slug === slug);
  if (!l) return {};
  return pageMetadata({ title: `${l.name} business centre, Dubai`, description: `${l.desc} ${l.address}, Dubai. Book a tour or enquire about an office.`, path: `/locations/${slug}` });
}

// Hero photographs too small for the full-height frame use the compact 3:2 frame.
const COMPACT_HERO = ['alsaqar-business-tower', 'ibn-battuta-gate', 'al-mashriq'];
const ROW = 'display:flex;flex-wrap:wrap;gap:4px 24px;padding:18px 0;border-bottom:1px solid rgba(25,81,94,.14)';
const KEY = 'flex:0 0 110px;font-size:var(--blg);font-weight:500;letter-spacing:-0.02em;color:#1B1117';
const VAL_LINK = 'flex:1 1 220px;font-size:var(--blg);color:#19515E';

export default async function LocationPage({ params }: Params) {
  const { slug } = await params;
  const l = LOCATIONS.find((x) => x.slug === slug);
  if (!l) notFound();

  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.address}, Dubai`)}`;
  const facilityIcons = ['desks', 'meeting', 'cup', 'printer'];
  const facilities: StickyItem[] = [
    { t: 'Furnished offices', d: 'Small, medium and large offices to enquire about.' },
    ...AMENITIES.slice(1).map((a) => ({ t: a.name, d: a.copy })),
  ].map((it, i) => ({ ...it, pic: { icon: facilityIcons[i] || 'desks' }, ar: '16/6' }));

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Locations', path: '/locations' }, { name: l.name, path: `/locations/${slug}` }])} />
      <JsonLd data={locationJsonLd(l)} />
      <PageHero tone="soft" crumb="Locations" crumbHref="/locations" badge={l.name} title={l.name} lead={l.desc} cta="Book a tour" ctaHref={`/find-a-space?intent=tour&location=${l.slug}`} cta2="Enquire" cta2Href={`/find-a-space?location=${l.slug}`} pid={`locations-${l.slug}-01`} compact={COMPACT_HERO.includes(l.slug)} />

      <section data-tone="white" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:0 var(--pad);display:grid;grid-template-columns:var(--split);gap:var(--stack) var(--splitgap);align-items:start')}>
          <div style={sx('display:flex;flex-direction:column;gap:var(--stack);min-width:0')}>
            <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg)')}>
              <Badge variant="dark">Visit us</Badge>
              <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>Where to find this centre.</h2>
            </div>
            <div data-reveal="fade" data-delay="400" style={sx('display:flex;flex-direction:column;border-top:1px solid rgba(25,81,94,.14)')}>
              <div style={sx(ROW)}><span style={sx(KEY)}>Address</span><span style={sx('flex:1 1 220px;font-size:var(--blg);font-weight:300;letter-spacing:-0.02em;color:#212529')}>{l.address}, Dubai</span></div>
              <div style={sx(ROW)}><span style={sx(KEY)}>Phone</span><a href={SITE.phoneHref} style={sx(VAL_LINK)}>{SITE.phoneLabel}</a></div>
              <div style={sx(ROW)}><span style={sx(KEY)}>Email</span><a href={`mailto:${SITE.email}`} style={sx(VAL_LINK)}>{SITE.email}</a></div>
              <div style={sx(ROW)}><span style={sx(KEY)}>WhatsApp</span><a href={SITE.whatsappHref} target="_blank" rel="noopener" style={sx(VAL_LINK)}>{SITE.whatsappLabel}</a></div>
            </div>
            <p data-reveal="fade" data-delay="500" style={sx('margin:0;max-width:440px;font-size:var(--bsm);line-height:1.4;color:#60565C')}>Contact details are shared across Xavier&apos;s centres. Opening hours and directions are confirmed when you arrange a visit.</p>
          </div>
          <div data-reveal="fade" data-delay="200" style={sx('border-radius:12px;background:#E0F3EF;padding:clamp(24px,4vw,40px);display:flex;flex-direction:column;align-items:flex-start;gap:14px;min-width:0')}>
            <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#19515E" strokeWidth="1.5" strokeLinejoin="round"><path d={ICONS.pin} /></svg>
            <span style={sx('font-size:var(--h4);font-weight:400;line-height:1.2;letter-spacing:-0.02em;color:#1B1117')}>{l.name}</span>
            <span style={sx('font-size:var(--blg);font-weight:300;line-height:1.45;color:#212529')}>{l.address}, Dubai</span>
            <TextLink href={mapsHref} color="#19515E">Open in Maps</TextLink>
            <span style={sx('font-size:var(--cap);line-height:1.4;color:#60565C')}>Opens a map search for this address. The exact pin is to be verified.</span>
          </div>
        </div>
      </section>

      <section data-tone="mute" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut);overflow:hidden')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;align-items:center;gap:var(--stack)')}>
          <div style={sx('display:flex;flex-direction:column;align-items:center;text-align:center;gap:var(--hg)')}>
            <Badge variant="dark">Workspace options</Badge>
            <h2 data-reveal="words" style={sx('margin:0;max-width:640px;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117;text-wrap:balance')}>Enquire about a space at this location.</h2>
            <p data-reveal="fade" data-delay="400" style={sx('margin:0;max-width:480px;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:#212529')}>Availability varies by centre. Tell us what you need and the team will confirm the options here.</p>
          </div>
          <div style={sx('width:100%;display:grid;grid-template-columns:var(--c4);gap:24px;align-items:start')}>
            {SPACES.map((s, i) => (
              <Link key={s.slug} data-link="1" data-reveal="tall" data-delay={400 + i * 100} href={`/find-a-space?location=${l.slug}&space=${s.slug}`} className="hv-card" style={sx(`margin-top:var(--o${i + 1});min-height:200px;padding:28px 24px;border-radius:12px;background:#fff;border:1px solid rgba(25,81,94,.14);display:flex;flex-direction:column;gap:8px;color:#1B1117;transition:border-color .35s;min-width:0`)}>
                <span style={sx('font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em')}>{s.name}</span>
                <span style={sx('font-size:var(--bsm);line-height:1.4;color:#60565C')}>{s.copy}</span>
                <span style={sx('margin-top:auto;padding-top:20px;display:inline-flex;align-items:center;gap:6px;font-size:var(--btn);font-weight:500;color:#19515E')}>Enquire<ChevronIcon /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <StickySplit
        tone="soft"
        side="right"
        label="At this centre"
        // The approved design renders this heading without the centre name (see VISUAL_COMPARISON_REPORT.md).
        heading="Workspace and facilities."
        body="Xavier advertises furnished offices and shared facilities across its business centres."
        note="Facilities can vary by centre. Confirm what is available here when you arrange a visit."
        cta="Book a tour"
        ctaHref={`/find-a-space?intent=tour&location=${l.slug}`}
        items={facilities}
      />

      <section data-tone="warm" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:var(--stack)')}>
          <div style={sx('display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px 48px')}>
            <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:#1B1117')}>Other Xavier locations</h2>
            <TextLink href="/locations" color="#19515E" css="letter-spacing:-0.02em">View all locations</TextLink>
          </div>
          <LocGrid variant="list" exclude={l.slug} />
        </div>
      </section>

      <EnquiryBand tone="deep" badge="Book a tour" title={`Arrange a visit to ${l.name}.`} lead="Share your requirements, request a tour or enquire about an office." intent="tour" location={l.slug} />
    </>
  );
}
