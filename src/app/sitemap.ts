import type { MetadataRoute } from 'next';
import { LOCATIONS, SERVICES, SITE } from '@/data/site';

// Legal pages are left out until their approved text is published (they are also noindex).
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/', '/about', '/spaces', '/services',
    ...SERVICES.map((s) => `/services/${s.slug}`),
    '/locations',
    ...LOCATIONS.map((l) => `/locations/${l.slug}`),
    '/gallery', '/contact', '/find-a-space', '/faq',
  ];
  return paths.map((path) => ({ url: `${SITE.url}${path === '/' ? '' : path}`, changeFrequency: 'monthly', priority: path === '/' ? 1 : path.split('/').length > 2 ? 0.6 : 0.8 }));
}
