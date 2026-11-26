import { EnquiryBand } from '@/components/sections/EnquiryBand';
import { HScroll } from '@/components/sections/HScroll';
import { PageHero } from '@/components/sections/PageHero';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Business services in Dubai',
  description: "Explore Xavier's advertised corporate and administrative services, including EJARI, PRO, corporate services, business setup and trademark registration.",
  path: '/services',
});

export default function ServicesPage() {
  return (
    <>
      <PageHero tone="deep" badge="Business services" title="Practical support for your business in Dubai." lead="Explore Xavier's advertised corporate and administrative services and contact the team to discuss your requirements." cta="Contact the team" ctaHref="/contact" cluster />
      <HScroll kind="services" tone="warm" label="Our services" heading="Explore each service." cta="Speak with our team" ctaHref="/contact" />
      <EnquiryBand tone="mute" badge="Enquire" title="Discuss your requirements." lead="Tell us what your business needs and our team can help you explore the available options." />
    </>
  );
}
