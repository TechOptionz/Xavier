import type { CSSProperties, ReactNode } from 'react';

/**
 * Word-by-word entrance for first-screen headings.
 *
 * Headings further down the page are split and animated by the motion engine when they scroll into
 * view (`data-reveal="words"`). The page H1 is on screen at first paint, so its words are rendered on
 * the server and animated in CSS instead (`[data-enter-word]` in globals.css): same 800ms duration,
 * 20ms stagger and easing, but starting immediately rather than after hydration, which keeps the
 * largest contentful paint fast.
 *
 * `start` offsets the stagger when a heading is assembled from several pieces.
 */
export function enterWords(text: string, start = 0): ReactNode[] {
  const out: ReactNode[] = [];
  text.split(/\s+/).filter(Boolean).forEach((word, i) => {
    if (i > 0) out.push(' ');
    out.push(
      <span key={`${start + i}-${word}`} data-enter-word="" style={{ '--i': start + i } as CSSProperties}>
        {word}
      </span>,
    );
  });
  return out;
}

export function EnterWords({ text, start = 0 }: { text: string; start?: number }) {
  return <>{enterWords(text, start)}</>;
}
