import { EnterWords } from '@/components/animations/EnterWords';
import { GalleryGrid } from '@/components/gallery/GalleryGrid';
import { HScroll } from '@/components/sections/HScroll';
import { Badge } from '@/components/ui/Labels';
import { pageMetadata } from '@/lib/seo';
import { sx } from '@/lib/sx';

export const metadata = pageMetadata({
  title: 'Gallery',
  description: "Explore photographs of the furnished offices, meeting rooms and shared facilities available across Xavier's business centres in Dubai.",
  path: '/gallery',
});

export default function GalleryPage() {
  return (
    <>
      <section data-tone="deep" style={sx('background:var(--s-bg);padding:0 var(--gut)')}>
        <div style={sx('max-width:var(--maxw);margin:0 auto;padding:var(--heroti) var(--pad) calc(var(--stack) + clamp(110px,14vw,200px));border-left:1px solid var(--s-line);border-right:1px solid var(--s-line);display:flex;flex-direction:column;align-items:flex-start;gap:16px')}>
          <Badge edge="line" data-enter="fade" data-delay="100">Gallery</Badge>
          <h1 style={sx('margin:0;max-width:760px;font-size:var(--h1);font-weight:400;line-height:1.05;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}><EnterWords text="Explore the spaces at Xavier." /></h1>
          <p data-enter="fade" data-delay="400" style={sx('margin:0;max-width:520px;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:var(--s-fg);text-wrap:pretty')}>Discover the furnished offices and facilities available across our business centres.</p>
        </div>
      </section>

      <section data-tone="white" style={sx('background:var(--s-bg);padding:0 var(--gut) var(--sec)')}>
        <div style={sx('max-width:var(--maxw);margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:16px')}>
          <GalleryGrid />
          <p style={sx('margin:24px 0 0;max-width:520px;font-size:var(--bsm);line-height:1.4;color:#60565C')}>Interior photographs are not labelled by centre until their locations are confirmed.</p>
        </div>
      </section>

      <HScroll kind="gallery" tone="soft" label="Our buildings" heading="A closer look at our spaces." cta="Book a tour" ctaHref="/find-a-space?intent=tour" />
    </>
  );
}
