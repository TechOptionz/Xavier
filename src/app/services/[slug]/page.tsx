import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ServiceView } from '@/components/services/ServiceView';
import { JsonLd } from '@/components/ui/JsonLd';
import { SERVICE_PAGES } from '@/data/services';
import { SERVICES } from '@/data/site';
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from '@/lib/seo';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => SERVICES.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);
  const page = SERVICE_PAGES[slug];
  if (!service || !page) return {};
  return pageMetadata({ title: `${service.name} in Dubai`, description: `${page.introH} ${service.copy}`, path: `/services/${slug}` });
}

export default async function ServicePage({ params }: Params) {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);
  const page = SERVICE_PAGES[slug];
  if (!service || !page) notFound();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Business services', path: '/services' }, { name: service.name, path: `/services/${slug}` }])} />
      <JsonLd data={faqJsonLd(page.faqs)} />
      <ServiceView service={service} page={page} />
    </>
  );
}
