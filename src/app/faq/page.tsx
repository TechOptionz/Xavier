import { FaqList } from '@/components/sections/FaqList';
import { PageHero } from '@/components/sections/PageHero';
import { PrimaryButton } from '@/components/ui/Buttons';
import { JsonLd } from '@/components/ui/JsonLd';
import { FAQS } from '@/data/site';
import { faqJsonLd, pageMetadata } from '@/lib/seo';
import { sx } from '@/lib/sx';

export const metadata = pageMetadata({
  title: 'Frequently asked questions',
  description: "Answers to common questions about Xavier's offices, meeting rooms and rental terms.",
  path: '/faq',
});

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(FAQS)} />
      <PageHero tone="blush" badge="FAQ" title="Frequently asked questions" lead="Answers to common questions about Xavier's offices, meeting rooms and rental terms." />
      <section data-tone="white" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:grid;grid-template-columns:var(--faqcols);gap:var(--stack) 64px;align-items:start')}>
          <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
            <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h3);font-weight:400;line-height:1.15;letter-spacing:-0.02em;color:#1B1117;text-wrap:balance')}>Still have a question?</h2>
            <p data-reveal="fade" data-delay="400" style={sx('margin:0;max-width:340px;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:#212529')}>Speak with our team about a workspace that suits your business.</p>
            <PrimaryButton href="/contact" size="sm" data-reveal="up" data-delay="500">Contact us</PrimaryButton>
          </div>
          <FaqList />
        </div>
      </section>
    </>
  );
}
