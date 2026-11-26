import Link from 'next/link';
import { enterWords } from '@/components/animations/EnterWords';
import { LocGrid } from '@/components/locations/LocGrid';
import { Amenities } from '@/components/sections/Amenities';
import { Collage } from '@/components/sections/Collage';
import { FaqList } from '@/components/sections/FaqList';
import { HeroRotator } from '@/components/sections/HeroRotator';
import { HomeSteps } from '@/components/sections/HomeSteps';
import { HScroll } from '@/components/sections/HScroll';
import { ChevronIcon, OutlineButton, PrimaryButton } from '@/components/ui/Buttons';
import { Badge, Eyebrow } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import type { PicSpec } from '@/components/ui/Pic';
import { SPACES } from '@/data/site';
import { sx } from '@/lib/sx';

const STAT = 'display:flex;flex-direction:column;gap:6px;padding:0 20px 0 0;min-width:0';
const STAT_NUM = 'font-size:var(--h3);font-weight:400;line-height:1;letter-spacing:-0.02em;color:#19515E';
const STAT_LABEL = 'font-size:var(--bsm);line-height:1.3;color:var(--s-sub)';
const H2 = 'margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;text-wrap:balance';

// Photograph (or pictogram, where no approved photograph exists) for each space card, in order.
const SPACE_PICS: PicSpec[] = [{ pid: 'home-05' }, { pid: 'home-06' }, { icon: 'desks' }, { pid: 'home-08', pos: '50% 45%', ar: '278/156' }];

export default function HomePage() {
  return (
    <>
      <section data-tone="soft" style={sx('background:var(--s-bg);padding:0 var(--gut)')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:var(--herot2) var(--pad) var(--herob2);border-left:1px solid var(--s-line);border-right:1px solid var(--s-line);display:grid;grid-template-columns:var(--split);gap:var(--stack) 64px;align-items:center')}>
          <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:28px;min-width:0')}>
            <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:16px')}>
              <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:10px')}>
                <Eyebrow data-enter="fade" data-delay="100" css="font-size:var(--lab);letter-spacing:-0.01em">Flexible workspaces in Dubai</Eyebrow>
                <h1 style={sx('margin:0;font-size:var(--h1);font-weight:400;line-height:1.05;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance')}>{enterWords('Find the')} <span style={sx('color:#F3385F')}>{enterWords('right space', 2)}</span> {enterWords('for your business.', 4)}</h1>
              </div>
              <p data-enter="fade" data-delay="400" style={sx('margin:0;max-width:480px;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:var(--s-fg);text-wrap:pretty')}>Discover flexible office solutions and business support designed for entrepreneurs, growing teams and established companies across Dubai.</p>
            </div>
            <div data-enter="up" data-delay="500" style={sx('display:flex;flex-wrap:wrap;justify-content:flex-start;gap:12px;width:var(--btnw)')}>
              <PrimaryButton href="/find-a-space" size="sm" block>Find your space</PrimaryButton>
              <OutlineButton href="/find-a-space?intent=tour" size="sm">Book a tour</OutlineButton>
            </div>
            <div data-enter="up" data-delay="600" style={sx('width:100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;padding-top:24px;border-top:1px solid var(--s-line)')}>
              <div style={sx(`${STAT};border-right:1px solid var(--s-line)`)}><span style={sx(STAT_NUM)}>5</span><span style={sx(STAT_LABEL)}>advertised locations across Dubai</span></div>
              <div style={sx(`${STAT};border-right:1px solid var(--s-line)`)}><span style={sx(STAT_NUM)}>3</span><span style={sx(STAT_LABEL)}>office sizes, plus meeting rooms</span></div>
              <div style={sx(STAT)}><span style={sx(STAT_NUM)}>5</span><span style={sx(STAT_LABEL)}>business support services</span></div>
            </div>
          </div>
          <div data-enter="fade" data-delay="300" style={sx('position:relative;min-width:0')}>
            <HeroRotator />
            <div data-tone="deep" style={sx('position:absolute;left:16px;bottom:16px;max-width:calc(100% - 32px);display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:12px;background:var(--s-bg)')}>
              <span style={sx('flex:none;width:7px;height:7px;transform:rotate(45deg);border:1.25px solid #58CBC0')} />
              <span style={sx('font-size:var(--bsm);font-weight:500;line-height:1.3;color:var(--s-fg)')}>Operating in Dubai since July 2021.</span>
            </div>
          </div>
        </div>
      </section>

      <section data-tone="warm" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut);overflow:hidden')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;align-items:center;gap:var(--stack)')}>
          <div style={sx('display:flex;flex-direction:column;align-items:center;text-align:center;gap:var(--hg)')}>
            <Badge>Our spaces</Badge>
            <h2 data-reveal="words" style={sx(`${H2};max-width:640px;color:#1B1117`)}>A workspace for every stage of your business.</h2>
          </div>
          <div style={sx('width:100%;display:grid;grid-template-columns:var(--c4);gap:24px;align-items:start')}>
            {SPACES.map((s, i) => (
              <Link key={s.slug} data-reveal="tall" data-delay={400 + i * 100} href="/spaces" className="hv-card" style={sx(`margin-top:var(--o${i + 1});min-height:243px;padding:20px 24px 32px;border-radius:12px;background:#fff;border:1px solid rgba(25,81,94,.14);display:flex;flex-direction:column;gap:8px;color:#1B1117;transition:border-color .35s`)}>
                <span style={sx('display:block;position:relative;width:100%;max-width:278px;aspect-ratio:278/156;border-radius:8px;overflow:hidden;background:#E0F3EF;margin-bottom:10px')}><Pic {...SPACE_PICS[i]} sizes="278px" /></span>
                <span style={sx('font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em')}>{s.name}</span>
                <span style={sx('font-size:var(--bsm);line-height:1.3;color:#60565C')}>{s.copy}</span>
              </Link>
            ))}
          </div>
          <PrimaryButton href="/spaces" size="sm" data-reveal="up" data-delay="400">Explore our spaces</PrimaryButton>
        </div>
      </section>

      <HScroll kind="services" tone="deep" label="Business support" heading="Support beyond your office." cta="Explore business services" ctaHref="/services" />

      <Collage />

      <section data-tone="white" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:var(--stack)')}>
          <div style={sx('display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px 48px')}>
            <div style={sx('flex:1 1 420px;display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
              <Badge variant="dark">Find us</Badge>
              <h2 data-reveal="words" style={sx(`${H2};max-width:560px;color:#1B1117`)}>Your business, connected to Dubai.</h2>
            </div>
            <p data-reveal="fade" data-delay="400" style={sx('flex:0 1 360px;margin:0;font-size:var(--blg);font-weight:300;line-height:1.4;letter-spacing:-0.02em;color:#212529;text-wrap:pretty')}>Explore Xavier&apos;s five advertised locations and find a workspace in an area that suits your team.</p>
          </div>
          <LocGrid variant="cards" />
          <PrimaryButton href="/locations" size="sm" css="align-self:flex-start">View all locations</PrimaryButton>
        </div>
      </section>

      <Amenities tone="mute" />

      <HomeSteps />

      <section data-tone="soft" style={sx('background:var(--s-bg);padding:0 var(--gut)')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:var(--sec) var(--pad) calc(var(--stack) + clamp(110px,14vw,200px));border-left:1px solid var(--s-line);border-right:1px solid var(--s-line);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px 48px')}>
          <div style={sx('flex:1 1 420px;display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0')}>
            <Badge edge="line">Gallery</Badge>
            <h2 data-reveal="words" style={sx(`${H2};color:var(--s-fg)`)}>Take a look inside Xavier.</h2>
          </div>
          <PrimaryButton href="/gallery" size="sm" data-reveal="up" data-delay="400">View gallery</PrimaryButton>
        </div>
      </section>
      <section data-tone="warm" style={sx('background:var(--s-bg);padding:0 var(--gut) var(--sec);display:flow-root')}>
        <div style={sx('max-width:1280px;margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column')}>
          <div data-reveal="fade" data-delay="200" style={sx('margin-top:calc(-1 * clamp(110px,14vw,200px));background:#19515E;--focus:#58CBC0;border-radius:16px;padding:12px;display:grid;grid-template-columns:var(--feat);gap:16px 40px')}>
            <Link href="/gallery" aria-label="View gallery" tabIndex={-1} style={sx('background:#E0F3EF;overflow:hidden;position:relative;aspect-ratio:1/1;border-radius:12px;display:flex;align-items:flex-end;min-width:0')}><Pic pid="home-48" sizes="(max-width: 759px) 100vw, 562px" /></Link>
            <div style={sx('display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:24px;padding:20px 28px 28px 12px;min-width:0')}>
              <span style={sx('font-size:var(--cap);color:rgba(255,255,255,.7)')}>Featured</span>
              <p style={sx('margin:0;max-width:440px;font-size:var(--h3);font-weight:400;line-height:1.15;letter-spacing:-0.02em;color:#fff;text-wrap:balance')}>Explore furnished offices, shared facilities and professional meeting environments.</p>
              <Link data-link="1" href="/gallery" style={sx('display:inline-flex;align-items:center;gap:6px;padding-bottom:4px;border-bottom:1px solid #fff;color:#fff;font-size:var(--lab);font-weight:500')}>View gallery<ChevronIcon /></Link>
            </div>
          </div>
        </div>
      </section>

      <section data-tone="white" style={sx('background:var(--s-bg);padding:var(--sec) var(--gut)')}>
        <div style={sx('max-width:980px;margin:0 auto;padding:0 var(--pad);display:flex;flex-direction:column;gap:var(--stack)')}>
          <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg)')}>
            <Badge>FAQ</Badge>
            <h2 data-reveal="words" style={sx(`${H2};color:#1B1117`)}>Frequently asked questions</h2>
          </div>
          <FaqList />
        </div>
      </section>
    </>
  );
}
