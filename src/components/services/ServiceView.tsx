import Link from 'next/link';
import { EnquiryBand } from '@/components/sections/EnquiryBand';
import { FaqList } from '@/components/sections/FaqList';
import { PageHero } from '@/components/sections/PageHero';
import { StaggerCards } from '@/components/sections/StaggerCards';
import { StickySplit } from '@/components/sections/StickySplit';
import { ArrowIcon, ChevronIcon, PrimaryButton, TextLink } from '@/components/ui/Buttons';
import { Eyebrow, TickIcon } from '@/components/ui/Labels';
import { Pic } from '@/components/ui/Pic';
import type { ServicePage } from '@/data/services';
import { SERVICES, SITE, pad2 } from '@/data/site';
import type { Service } from '@/data/site';
import { sx } from '@/lib/sx';
import { ServiceProcess } from './ServiceProcess';
import type { ProcessStep } from './ServiceProcess';

const SECTION = 'background:var(--s-bg);padding:var(--sec) var(--gut)';
const WRAP = 'max-width:var(--maxw);margin:0 auto;padding:0 var(--pad)';
const H2 = 'margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:var(--s-fg);text-wrap:balance';
const HEAD_COL = 'display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg);min-width:0';
const HEAD_ROW = 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:20px 48px';
const STACK_BGS = ['#fff', '#E0F3EF', '#FCEEF1', '#C4E6E1'];

function LineIcon({ d, size, stroke, css }: { d: string; size: number; stroke: number; css?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#19515E" strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round" style={css ? sx(css) : undefined}>
      <path d={d} />
    </svg>
  );
}

/**
 * Service detail page. Every service shares this section order, while its data (data/services.ts)
 * picks the surface tones, the mirrored sides and the layout of the "areas" and "process" sections,
 * so each of the five pages keeps its own composition.
 */
export function ServiceView({ service: s, page: d }: { service: Service; page: ServicePage }) {
  const t = d.tones;
  const left = d.side === 'left';
  const enquireHref = `/find-a-space?space=${s.slug}`;
  const steps: ProcessStep[] = d.stepList.map(([title, desc], i) => ({ n: pad2(i), title, desc, photo: d.stepPhotos[i] }));
  const others = SERVICES.filter((x) => x.slug !== s.slug);

  return (
    <>
      <PageHero tone={t.hero} flip={d.flip} crumb="Business services" crumbHref="/services" badge={s.name} title={s.name} lead={s.copy} cta="Enquire about this service" ctaHref={enquireHref} cta2="Speak with our team" cta2Href="/contact" file={s.photo} />

      {/* Introduction */}
      <section data-tone={t.intro} style={sx(SECTION)}>
        <div style={sx(`${WRAP};display:grid;grid-template-columns:var(--split);gap:var(--hg) var(--splitgap);align-items:start`)}>
          <div style={sx(HEAD_COL)}>
            <Eyebrow>{d.label}</Eyebrow>
            <h2 data-reveal="words" style={sx(H2)}>{d.introH}</h2>
          </div>
          {/* Reading column: a larger lead paragraph, regular-weight body at a ~65-character measure. */}
          <div data-reveal="fade" data-delay="300" style={sx('display:flex;flex-direction:column;gap:20px;min-width:0;max-width:620px')}>
            {d.intro.map((p, i) => (
              <p key={p} style={sx(i === 0
                ? 'margin:0;font-size:var(--tlg);font-weight:400;line-height:1.5;letter-spacing:-0.015em;color:var(--s-fg);text-wrap:pretty'
                : 'margin:0;font-size:calc(var(--blg) + 1px);font-weight:400;line-height:1.65;letter-spacing:-0.005em;color:var(--s-fg);text-wrap:pretty')}>{p}</p>
            ))}
            <div style={sx('margin-top:12px;padding:22px 26px;border-radius:12px;background:#FCEEF1;border:1px solid rgba(243,56,95,.22);border-left:3px solid #F3385F;display:flex;flex-direction:column;gap:10px')}>
              <span style={sx('display:flex;align-items:center;gap:8px;font-size:calc(var(--cap) + 1px);font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#1B1117')}><span style={sx('width:7px;height:7px;transform:rotate(45deg);border:1.25px solid #F3385F')} />To be confirmed with Xavier</span>
              <p style={sx('margin:0;font-size:calc(var(--bsm) + 1px);line-height:1.6;color:#1B1117;text-wrap:pretty')}>{d.verify}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Purpose */}
      <section data-tone={t.purpose} style={sx(SECTION)}>
        <div style={sx(`${WRAP};display:grid;grid-template-columns:var(--split);gap:var(--stack) var(--splitgap);align-items:center`)}>
          <div style={sx(HEAD_COL)}>
            <Eyebrow>Why it matters</Eyebrow>
            <h2 data-reveal="words" style={sx(H2)}>{d.purposeH}</h2>
            <p data-reveal="fade" data-delay="400" style={sx('margin:0;max-width:480px;font-size:var(--blg);font-weight:300;line-height:1.5;letter-spacing:-0.02em;color:var(--s-fg);text-wrap:pretty')}>{d.purpose}</p>
            <TextLink href={enquireHref} css="letter-spacing:-0.02em" data-reveal="up" data-delay="500">Discuss your requirements</TextLink>
          </div>
          <div data-reveal="block" data-delay="200" style={sx(`order:${left ? 'var(--flipo)' : '0'};border-radius:16px;background:#FCEEF1;border:1px solid rgba(243,56,95,.22);padding:clamp(24px,4vw,48px);min-height:calc(260px * var(--mh));display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:20px;min-width:0`)}>
            <span style={sx('width:9px;height:9px;transform:rotate(45deg);border:1.5px solid #F3385F')} />
            <p style={sx('margin:0;font-size:var(--h4);font-weight:400;line-height:1.3;letter-spacing:-0.02em;color:#1B1117;text-wrap:balance')}>{s.copy}</p>
            <span style={sx('font-size:var(--cap);font-weight:500;color:#60565C')}>{s.name}</span>
          </div>
        </div>
      </section>

      {/* Areas of assistance */}
      {d.areas === 'sticky' ? (
        <StickySplit tone={t.areas} side="right" label="Areas of assistance" heading={d.areasH} body={d.ctaP} cta="Enquire about this service" ctaHref={enquireHref} items={d.items.map((a) => ({ pic: a.p ? { file: a.p } : { d: a.i }, ar: a.p ? '16/9' : '16/6', t: a.t, d: a.d }))} />
      ) : (
        <section data-tone={t.areas} data-track="view" style={sx(`${SECTION};overflow:clip`)}>
          <div style={sx(`${WRAP};display:flex;flex-direction:column;gap:var(--stack)`)}>
            <div style={sx(HEAD_ROW)}>
              <div style={sx(`flex:1 1 420px;${HEAD_COL}`)}>
                <Eyebrow>Areas of assistance</Eyebrow>
                <h2 data-reveal="words" style={sx(H2)}>{d.areasH}</h2>
              </div>
              <Link data-btn="1" data-reveal="up" data-delay="400" href={enquireHref} className="hv-line" style={sx('display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 14px;border-radius:10px;border:1px solid var(--s-out);color:var(--s-out);font-size:var(--btn);font-weight:500;letter-spacing:-0.02em;transition:background .4s')}>Enquire about this service<ArrowIcon /></Link>
            </div>
            {d.areas === 'cards' ? (
              <StaggerCards gap={16} delay={300} items={d.items.map((a) => ({ key: a.t, title: a.t, copy: a.d, pic: a.p ? { file: a.p } : { d: a.i } }))} />
            ) : null}
            {d.areas === 'stack' ? (
              <div style={sx('width:100%;max-width:940px;margin:0 auto;display:flex;flex-direction:column;gap:20px')}>
                {d.items.map((a, i) => (
                  <div key={a.t} data-stack-card="" style={sx(`position:var(--stickpos);top:calc(108px + ${i * 16}px);min-height:calc(240px * var(--mh));padding:clamp(24px,4vw,44px);border-radius:20px;background:${STACK_BGS[i % 4]};border:1px solid rgba(25,81,94,.16);display:flex;flex-wrap:wrap;gap:20px 44px;align-items:center`)}>
                    {a.p ? (
                      <div style={sx('flex:1 1 240px;max-width:340px;position:relative;aspect-ratio:4/3;border-radius:14px;overflow:hidden;background:#E0F3EF')}>
                        <Pic file={a.p} sizes="(max-width: 759px) 100vw, 340px" />
                      </div>
                    ) : (
                      <div style={sx('flex:none;display:flex;flex-direction:column;gap:18px')}>
                        <LineIcon d={a.i} size={36} stroke={1.2} />
                      </div>
                    )}
                    <div style={sx('flex:1 1 320px;display:flex;flex-direction:column;align-items:flex-start;gap:12px;min-width:0')}>
                      <span style={sx('font-size:var(--cap);font-weight:500;color:#60565C')}>{pad2(i)} / 04</span>
                      <span style={sx('font-size:var(--h3);font-weight:400;line-height:1.15;letter-spacing:-0.02em;color:#1B1117')}>{a.t}</span>
                      <span style={sx('max-width:480px;font-size:var(--blg);font-weight:300;line-height:1.5;color:#212529')}>{a.d}</span>
                      <TextLink href={enquireHref} color="#19515E">Discuss this with our team</TextLink>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
            {d.areas === 'list' ? (
              <div style={sx('display:flex;flex-direction:column;border-top:1px solid var(--s-line)')}>
                {d.items.map((a, i) => (
                  <div key={a.t} data-reveal="rise" data-delay={300 + i * 100} style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:10px 32px;padding:24px 0;border-bottom:1px solid var(--s-line)')}>
                    <span style={sx('flex:none;width:32px;font-size:var(--cap);font-weight:500;color:var(--s-sub)')}>{pad2(i)}</span>
                    {a.p ? (
                      <span style={sx('flex:none;position:relative;width:clamp(104px,13vw,160px);aspect-ratio:4/3;border-radius:10px;overflow:hidden;background:#E0F3EF')}>
                        <Pic file={a.p} sizes="160px" />
                      </span>
                    ) : <LineIcon d={a.i} size={26} stroke={1.3} css="flex:none" />}
                    <span style={sx('flex:1 1 240px;font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em;color:var(--s-fg)')}>{a.t}</span>
                    <span style={sx('flex:2 1 300px;font-size:var(--bsm);line-height:1.45;color:var(--s-sub)')}>{a.d}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      )}

      {/* Consultation banner */}
      <section data-tone={t.cta} style={sx(SECTION)}>
        <div style={sx(WRAP)}>
          <div data-tone="deep" data-reveal="block" data-delay="200" style={sx('border-radius:28px;background:var(--s-bg);padding:clamp(28px,4vw,48px);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:24px 48px')}>
            <div style={sx('flex:1 1 380px;display:flex;flex-direction:column;gap:10px;min-width:0')}>
              <h2 style={sx('margin:0;font-size:var(--h3);font-weight:400;line-height:1.15;letter-spacing:-0.02em;color:var(--s-fg);text-wrap:balance')}>{d.ctaH}</h2>
              <p style={sx('margin:0;max-width:520px;font-size:var(--blg);font-weight:300;line-height:1.45;color:var(--s-sub)')}>{d.ctaP}</p>
            </div>
            <div style={sx('display:flex;flex-wrap:wrap;gap:12px;width:var(--btnw)')}>
              <PrimaryButton href={enquireHref} block>{d.ctaLabel}</PrimaryButton>
              <a href={SITE.phoneHref} className="hv-line" style={sx('display:inline-flex;align-items:center;justify-content:center;width:var(--btnw);height:44px;padding:0 14px;border-radius:10px;border:1px solid var(--s-out);color:var(--s-out);font-size:var(--btn);font-weight:500;letter-spacing:-0.02em;transition:background .4s')}>Call {SITE.phoneShort}</a>
            </div>
          </div>
        </div>
      </section>

      {/* Suitability */}
      <section data-tone={t.suited} style={sx(SECTION)}>
        <div style={sx(`${WRAP};display:grid;grid-template-columns:var(--split);gap:var(--stack) var(--splitgap);align-items:center`)}>
          <div style={sx(HEAD_COL)}>
            <Eyebrow>Suitable for</Eyebrow>
            <h2 data-reveal="words" style={sx(H2)}>{d.suitedH}</h2>
            <ul style={sx('list-style:none;margin:0;padding:0;width:100%;display:flex;flex-direction:column;border-top:1px solid var(--s-line)')}>
              {d.suited.map((text, i) => (
                <li key={text} data-reveal="rise" data-delay={300 + i * 80} style={sx('display:flex;align-items:center;gap:14px;padding:16px 0;border-bottom:1px solid var(--s-line)')}>
                  <TickIcon />
                  <span style={sx('font-size:var(--blg);line-height:1.4;letter-spacing:-0.02em;color:var(--s-fg)')}>{text}</span>
                </li>
              ))}
            </ul>
            <PrimaryButton href="/contact" data-reveal="up" data-delay="500">Speak with our team</PrimaryButton>
          </div>
          <div data-reveal="block" data-delay="200" style={sx(`order:${left ? '0' : 'var(--flipo)'};position:relative;aspect-ratio:5/4;max-height:420px;border-radius:16px;overflow:hidden;background:#E0F3EF;min-width:0`)}>
            <Pic file={d.suitedPhoto} sizes="(max-width: 759px) 100vw, 720px" />
          </div>
        </div>
      </section>

      {/* Process */}
      <ServiceProcess layout={d.steps} tone={t.process} heading={d.stepsH} steps={steps} enquireHref={enquireHref} />

      {/* FAQ */}
      <section data-tone={t.faq} style={sx(SECTION)}>
        <div style={sx(`${WRAP};display:grid;grid-template-columns:var(--faqcols);gap:var(--stack) 64px;align-items:start`)}>
          <div style={sx(HEAD_COL)}>
            <Eyebrow>FAQ</Eyebrow>
            <h2 data-reveal="words" style={sx(H2)}>Common questions</h2>
            <TextLink href={SITE.phoneHref}>Request a callback on {SITE.phoneShort}</TextLink>
          </div>
          <FaqList items={d.faqs} />
        </div>
      </section>

      {/* Related services */}
      <section data-tone={t.related} style={sx(SECTION)}>
        <div style={sx(`${WRAP};display:flex;flex-direction:column;gap:var(--stack)`)}>
          <div style={sx('display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px 48px')}>
            <div style={sx('display:flex;flex-direction:column;align-items:flex-start;gap:var(--hg)')}>
              <Eyebrow>Business support</Eyebrow>
              <h2 data-reveal="words" style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em;color:var(--s-fg)')}>Related services</h2>
            </div>
            <TextLink href="/services">Explore all business services</TextLink>
          </div>
          <div style={sx('display:grid;grid-template-columns:var(--c4);gap:32px 16px')}>
            {others.map((o, i) => (
              <Link key={o.slug} data-link="1" data-reveal="rise" data-delay={200 + i * 100} href={`/services/${o.slug}`} style={sx('display:flex;flex-direction:column;gap:14px;color:var(--s-fg);min-width:0')}>
                <span style={sx('background:#E0F3EF;overflow:hidden;position:relative;aspect-ratio:4/3;border-radius:12px;display:flex;align-items:flex-end')}><Pic file={o.photo} sizes="(max-width: 759px) 100vw, (max-width: 1199px) 50vw, 480px" /></span>
                <span style={sx('display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:var(--tlg);font-weight:500;line-height:1.2;letter-spacing:-0.02em')}>{o.name}<ChevronIcon size={14} css="flex:none;color:var(--s-link)" /></span>
                <span style={sx('font-size:var(--bsm);line-height:1.45;color:var(--s-sub)')}>{o.copy}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <EnquiryBand tone={t.band} badge="Enquire" title={`Enquire about ${s.name}.`} lead="Tell us what your business needs and our team can help you explore the available options. This service is preselected in the form." space={s.slug} />
    </>
  );
}
