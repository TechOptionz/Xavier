import Link from 'next/link';
import { PageHero } from '@/components/sections/PageHero';
import { SITE } from '@/data/site';
import { sx } from '@/lib/sx';

const LINK = 'font-size:var(--btn);font-weight:500;color:#19515E';
const BODY = 'margin:0;font-size:var(--blg);line-height:1.5;color:#60565C';

/**
 * Legal page shell. Xavier's approved legal wording has not been supplied yet, so the page states
 * that plainly instead of inventing text (see docs/CONTENT_REVIEW.md). Replace the body with the
 * approved copy when it is available.
 */
export function LegalPage({ kind }: { kind: 'privacy' | 'terms' }) {
  const terms = kind === 'terms';
  return (
    <>
      <PageHero tone="soft" badge="Legal" title={terms ? 'Terms & Conditions' : 'Privacy Policy'} lead="Xavier Business Centre, Dubai, United Arab Emirates." />
      <section data-tone="warm" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad)')}>
          <div style={sx('max-width:660px;display:flex;flex-direction:column;gap:24px')}>
            <h2 style={sx('margin:0;font-size:var(--h4);font-weight:400;line-height:1.2;letter-spacing:-0.02em;color:#1B1117')}>Approved legal text pending</h2>
            <p style={sx(BODY)}>{terms ? "Xavier's existing approved terms and conditions" : "Xavier's existing approved privacy policy"} will be carried over to this page unchanged once verified.</p>
            <p style={sx(BODY)}>For questions in the meantime, email <a href={`mailto:${SITE.email}`} style={sx('color:#19515E;text-decoration:underline')}>{SITE.email}</a> or call <a href={SITE.phoneHref} style={sx('color:#19515E;text-decoration:underline')}>{SITE.phoneLabel}</a>.</p>
            <div style={sx('display:flex;flex-wrap:wrap;gap:10px 28px;padding-top:24px;border-top:1px solid rgba(25,81,94,.14)')}>
              <Link href="/privacy" style={sx(LINK)}>Privacy Policy</Link>
              <Link href="/terms" style={sx(LINK)}>Terms &amp; Conditions</Link>
              <Link href="/contact" style={sx(LINK)}>Contact</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
