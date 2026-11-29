import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { MotionProvider } from '@/components/animations/MotionProvider';
import { ClosingCtaGate } from '@/components/layout/ClosingCta';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/navigation/Header';
import { PrimaryButton } from '@/components/ui/Buttons';
import { SITE } from '@/data/site';
import { organizationJsonLd } from '@/lib/seo';
import { sx } from '@/lib/sx';
import '@/styles/globals.css';

// Inter with its optical-size axis, self-hosted at build time (same family and axes as the design).
const inter = Inter({ subsets: ['latin'], axes: ['opsz'], display: 'swap', variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'Xavier Business Centre | Flexible workspaces in Dubai', template: '%s | Xavier Business Centre' },
  description: 'Discover flexible office solutions and business support designed for entrepreneurs, growing teams and established companies across Dubai.',
  applicationName: SITE.name,
  alternates: { canonical: '/' },
  icons: {
    icon: [
      { url: '/branding/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/branding/favicon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/branding/favicon-180.png', sizes: '180x180' }],
  },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: 'en_AE',
    url: '/',
    images: [{ url: '/images/040-location-al-muteena-bn-complex-exterior.jpg', width: 1430, height: 858, alt: 'BN Complex building in Al Muteena, Dubai' }],
  },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#19515E' };

// Marks the document as script-enabled before first paint (see the reveal rule in globals.css) and
// guarantees hidden reveal targets are released even if the app bundle never boots.
const PRE_HYDRATION = "document.documentElement.setAttribute('data-js','');setTimeout(function(){document.documentElement.setAttribute('data-motion','')},4000);";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRE_HYDRATION }} />
      </head>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <div style={sx('min-height:100vh;display:flex;flex-direction:column;background:#fff')}>
          <Header />
          <main id="main" style={sx('flex:1;min-width:0')}>{children}</main>
          <ClosingCtaGate>
            <section data-tone="deep" style={sx('background:var(--s-bg);padding:0 var(--gut)')}>
              <div style={sx('max-width:var(--maxw);margin:0 auto;padding:100px var(--pad) 50px;border-left:1px solid var(--s-line);border-right:1px solid var(--s-line);display:flex;flex-direction:column;align-items:center;text-align:center;gap:var(--hg)')}>
                <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}>Ready to find your next office?</h2>
                <p data-reveal="fade" data-delay="400" style={sx('margin:0;font-size:var(--blg);font-weight:300;letter-spacing:-0.02em;color:var(--s-fg);max-width:520px')}>Speak with our team about a workspace that suits your business.</p>
                <PrimaryButton href="/contact" size="sm" data-reveal="up" data-delay="500">Contact us</PrimaryButton>
              </div>
            </section>
          </ClosingCtaGate>
          <Footer />
          <a href={SITE.whatsappHref} target="_blank" rel="noopener" aria-label="Chat with Xavier on WhatsApp" className="ac-96" style={sx('position:fixed;right:24px;bottom:24px;z-index:40;width:56px;height:56px;border-radius:50%;background:#00E785;color:#1B1117;display:flex;align-items:center;justify-content:center;transition:transform .2s')}>
            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
          </a>
        </div>
        <MotionProvider />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }} />
      </body>
    </html>
  );
}
