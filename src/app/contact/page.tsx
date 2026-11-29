import { LocGrid } from '@/components/locations/LocGrid';
import { EnquiryBand } from '@/components/sections/EnquiryBand';
import { Badge } from '@/components/ui/Labels';
import { pageMetadata } from '@/lib/seo';
import { firstParam } from '@/lib/params';
import type { SearchParams } from '@/lib/params';
import { sx } from '@/lib/sx';

export const metadata = pageMetadata({
  title: 'Contact',
  description: 'Contact Xavier Business Centre in Dubai by email, phone or WhatsApp, or send an enquiry about an office, meeting room or business service.',
  path: '/contact',
});

export default async function ContactPage({ searchParams }: { searchParams: SearchParams }) {
  const q = await searchParams;
  return (
    <>
      <EnquiryBand tone="soft" hero badge="Contact" title="Let's talk about your workspace." lead="Tell us what your business needs and our team can help you explore the available options." intent={firstParam(q.intent)} location={firstParam(q.location)} space={firstParam(q.space)} />
      <section data-tone="warm" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:var(--stack)')}>
          <div style={sx('display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px 48px')}>
            <div style={sx('flex:1 1 420px;display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
              <Badge variant="dark">Find us</Badge>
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
