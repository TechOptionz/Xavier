import type { Metadata } from 'next';
import { PageHero } from '@/components/sections/PageHero';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false, follow: true } };

export default function NotFound() {
  return <PageHero tone="soft" badge="Page not found" title="We couldn't find that page." lead="The page may have moved. Head back to the homepage or find a workspace that suits your business." cta="Back to home" ctaHref="/" cta2="Find a space" cta2Href="/find-a-space" />;
}
