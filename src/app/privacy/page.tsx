import { LegalPage } from '@/components/sections/LegalPage';
import { pageMetadata } from '@/lib/seo';

// Not indexed until the approved policy text is published.
export const metadata = pageMetadata({ title: 'Privacy Policy', description: 'Privacy policy for Xavier Business Centre, Dubai, United Arab Emirates.', path: '/privacy', index: false });

export default function PrivacyPage() {
  return <LegalPage kind="privacy" />;
}
