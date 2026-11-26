import Image from 'next/image';
import Link from 'next/link';
import { LOCATIONS, SITE } from '@/data/site';
import { sx } from '@/lib/sx';
import { CurrentYear } from './CurrentYear';
import { NewsletterForm } from './NewsletterForm';

const HEAD = 'font-size:var(--cap);color:#60565C';
const LINK = 'font-size:var(--lab);font-weight:500;color:#1B1117;transition:color .6s cubic-bezier(.34,0,0,1)';
const COL = 'display:flex;flex-direction:column;gap:14px;min-width:0';
const CONTACT = 'font-size:var(--cap);font-weight:500;color:#19515E';

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="hv-sub" style={sx(LINK)}>{children}</Link>;
}

export function Footer() {
  return (
    <footer data-tone="soft" style={sx('background:var(--s-bg);padding:0 var(--gut) 40px')}>
      <div style={sx('max-width:1280px;margin:0 auto;padding:50px var(--pad) 80px;border-left:1px solid var(--s-line);border-right:1px solid var(--s-line);border-bottom:1px solid var(--s-line)')}>
        <div data-reveal="block" data-delay="200" style={sx('background:#fff;border-radius:12px;overflow:hidden;border:1px solid var(--s-line);max-width:1200px;margin:0 auto;--phc:#60565C')}>
          <div aria-hidden="true" style={sx('height:4px;background:linear-gradient(90deg,#58CBC0 0 72%,#F3385F 72% 100%)')} />
          <div style={sx('padding:clamp(28px,5vw,60px) clamp(20px,5.5vw,80px);display:flex;flex-wrap:wrap;gap:40px 48px')}>
            <Link href="/" aria-label="Xavier Business Centre, home" style={sx('flex:1 1 160px;display:block')}>
              <Image src="/branding/xavier-logo-horizontal.png" alt="Xavier Business Centre" width={720} height={183} sizes="180px" quality={90} style={sx('width:var(--logowf);height:auto;display:block')} />
            </Link>
            <nav aria-label="Footer" style={sx('flex:4 1 520px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:36px 24px')}>
              <div style={sx(COL)}>
                <span style={sx(HEAD)}>Company</span>
                <FooterLink href="/">Home</FooterLink>
                <FooterLink href="/about">About</FooterLink>
                <FooterLink href="/gallery">Gallery</FooterLink>
              </div>
              <div style={sx(COL)}>
                <span style={sx(HEAD)}>Workspaces and services</span>
                <FooterLink href="/spaces">Spaces</FooterLink>
                <FooterLink href="/services">Business services</FooterLink>
                <FooterLink href="/find-a-space">Find a space</FooterLink>
              </div>
              <div style={sx(COL)}>
                <span style={sx(HEAD)}>Locations</span>
                {LOCATIONS.map((l) => <FooterLink key={l.slug} href={`/locations/${l.slug}`}>{l.name}</FooterLink>)}
              </div>
              <div style={sx(COL)}>
                <span style={sx(HEAD)}>Support</span>
                <FooterLink href="/contact">Contact</FooterLink>
                <FooterLink href="/find-a-space?intent=tour">Book a tour</FooterLink>
                <FooterLink href="/faq">FAQ</FooterLink>
                <FooterLink href="/privacy">Privacy Policy</FooterLink>
                <FooterLink href="/terms">Terms &amp; Conditions</FooterLink>
              </div>
            </nav>
          </div>
          <div style={sx('margin:0 clamp(20px,5.5vw,80px);border-top:1px solid rgba(25,81,94,.14);padding:40px 0;display:flex;flex-wrap:wrap;gap:32px 48px;justify-content:space-between;align-items:flex-end')}>
            <p style={sx('margin:0;flex:1 1 320px;max-width:520px;font-size:var(--h3);font-weight:400;line-height:1.15;letter-spacing:-0.02em;color:#1B1117;text-wrap:balance')}>{SITE.description}</p>
            <NewsletterForm />
          </div>
          <div style={sx('margin:0 clamp(20px,5.5vw,80px);border-top:1px solid rgba(25,81,94,.14);padding:32px 0 clamp(28px,5vw,60px);display:flex;flex-wrap:wrap;gap:16px 24px;justify-content:space-between;align-items:center')}>
            <span style={sx('font-size:var(--cap);color:#60565C')}>© <CurrentYear /> Xavier Business Centre. Dubai, United Arab Emirates.</span>
            <div style={sx('display:flex;flex-wrap:wrap;gap:8px 20px')}>
              <a href={`mailto:${SITE.email}`} style={sx(CONTACT)}>{SITE.email}</a>
              <a href={SITE.phoneHref} style={sx(CONTACT)}>{SITE.phoneLabel}</a>
              <a href={SITE.whatsappHref} target="_blank" rel="noopener" style={sx(CONTACT)}>WhatsApp {SITE.whatsappLabel}</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
