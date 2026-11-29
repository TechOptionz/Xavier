import Image from 'next/image';
import { Eyebrow } from '@/components/ui/Labels';
import { COMMUNITY_LOGOS } from '@/data/site';
import { sx } from '@/lib/sx';

/** Copies of the logo set in the track. Half the track must be wider than the widest viewport. */
const COPIES = 4;

/**
 * "Member of our community" strip: a label beside a slow, edge-faded logo marquee. Logos sit in a muted
 * monochrome and take their own colours on hover; the marquee pauses on hover and becomes a static,
 * wrapped row under reduced motion (styles: `.cm-*` in globals.css).
 */
export function CommunityStrip() {
  return (
    <section data-tone="white" aria-label="Member of our community" style={sx('background:var(--s-bg);padding:0 var(--gut);border-bottom:1px solid var(--s-line)')}>
      <div className="cm-wrap" data-reveal="fade" style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad)')}>
        <div className="cm-label">
          <Eyebrow css="font-size:var(--lab);letter-spacing:-0.01em;white-space:nowrap">Member of our community</Eyebrow>
        </div>
        <div className="cm-view">
          <ul className="cm-track">
            {Array.from({ length: COPIES }, (_, copy) =>
              COMMUNITY_LOGOS.map((logo, i) => (
                <li key={`${copy}-${i}`} className="cm-item" data-dup={copy > 0 ? '' : undefined} aria-hidden={copy > 0 ? true : undefined}>
                  <Image src={logo.src} alt={copy > 0 ? '' : logo.name} width={logo.w} height={logo.h} unoptimized loading="lazy" />
                </li>
              )),
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
