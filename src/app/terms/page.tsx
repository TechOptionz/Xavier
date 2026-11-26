import { LegalPage } from '@/components/sections/LegalPage';
import { pageMetadata } from '@/lib/seo';

// Not indexed until the approved terms are published.
export const metadata = pageMetadata({ title: 'Terms & Conditions', description: 'Terms and conditions for Xavier Business Centre, Dubai, United Arab Emirates.', path: '/terms', index: false });

export default function TermsPage() {
  return <LegalPage kind="terms" />;
}
