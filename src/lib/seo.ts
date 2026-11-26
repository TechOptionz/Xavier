import type { Metadata } from 'next';
import { SITE } from '@/data/site';
import type { Faq, Location } from '@/data/site';

/** Per-page metadata with a canonical URL and matching Open Graph fields. */
export function pageMetadata({ title, description, path, index = true }: { title: string; description: string; path: string; index?: boolean }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} | ${SITE.name}`, description, url: path },
    twitter: { title: `${title} | ${SITE.name}`, description },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

// Structured data is limited to facts present in the approved content: no ratings, reviews, opening
// hours, geo-coordinates or prices are published.
export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/branding/favicon-512.png`,
    email: SITE.email,
    foundingDate: '2021-07',
    address: { '@type': 'PostalAddress', addressLocality: 'Dubai', addressCountry: 'AE' },
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer service', telephone: '800928437', email: SITE.email, areaServed: 'AE' }],
  };
}

export function breadcrumbJsonLd(trail: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: `${SITE.url}${t.path}` })),
  };
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function locationJsonLd(l: Location) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: `${SITE.name}, ${l.name}`,
    url: `${SITE.url}/locations/${l.slug}`,
    email: SITE.email,
    telephone: '800928437',
    parentOrganization: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    address: { '@type': 'PostalAddress', streetAddress: l.address, addressLocality: 'Dubai', addressCountry: 'AE' },
  };
}
