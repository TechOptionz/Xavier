# Xavier Business Centre — website

Production Next.js implementation of the approved Claude Design export for Xavier Business Centre (Dubai).
The export itself lives one directory up and is the visual source of truth; this project reproduces it page for
page, with real routes, server rendering, a working enquiry endpoint, SEO metadata and automated tests.

| | |
|---|---|
| Framework | Next.js 16.4 (App Router, Turbopack), React 19.3, TypeScript 5.9 (strict) |
| Styling | The export's own CSS tokens and inline declarations, carried over verbatim (no UI library, no Tailwind) |
| Animation | The export's own motion engine, ported to TypeScript (no animation library) |
| Tests | Playwright 1.65 (78 functional tests) plus screenshot comparison against the original export |
| Node | 20.9 or newer |

## Run it

```bash
npm install
npm run dev          # http://localhost:3000 (development)

npm run lint         # ESLint (next/core-web-vitals + typescript)
npm run typecheck    # tsc --noEmit, strict
npm run build        # production build
npm run start        # serve the production build on http://localhost:3000
npm test             # Playwright against the production build (rebuilds, then serves on :3100; stop `npm run start` first)
npm run test:dev     # the same suite against `next dev` (:3101)
```

First-time test setup: `npx playwright install chromium`.

Copy `.env.example` to `.env.local` to configure the site URL and enquiry delivery. Without delivery settings
the site runs normally and the enquiry form honestly reports that nothing was sent.

## Pages (21)

| Route | Notes |
|---|---|
| `/` | Home |
| `/about`, `/spaces`, `/gallery`, `/faq` | Static |
| `/services`, `/services/[slug]` | 5 services: `ejari`, `corporate`, `pro`, `business-setup`, `trademark-registration` |
| `/locations`, `/locations/[slug]` | 5 centres: `al-muteena`, `alsaqar-business-tower`, `ibn-battuta-gate`, `al-khabeesi`, `al-mashriq` |
| `/contact`, `/find-a-space` | Server-rendered; `?intent=tour`, `?location=<slug>`, `?space=<slug>` preselect the form |
| `/privacy`, `/terms` | Placeholders until approved legal text is supplied (noindex) |
| `/api/enquiry`, `/api/newsletter` | POST route handlers |
| `/sitemap.xml`, `/robots.txt`, 404 page | Generated |

"Book a tour" is `/find-a-space?intent=tour`. Legacy `.html` URLs from the old site redirect (see `next.config.ts`).

## Project structure

```
src/
  app/                    routes, layout, API handlers, sitemap/robots
  components/
    animations/           MotionProvider (boots the engine), EnterWords (first-screen H1 entrance)
    navigation/           Header (dropdowns, mobile menu, auto-hide)
    layout/               Footer, NewsletterForm, ClosingCta gate, CurrentYear
    sections/             PageHero, HScroll, Collage, StickySplit, Amenities, EnquiryBand, FaqList,
                          HeroRotator, HomeSteps, LegalPage
    services/             ServiceView (page template), ServiceProcess (pinned workflow, tabs)
    locations/            LocGrid (cards / list)
    gallery/              GalleryGrid (masonry + lightbox)
    forms/                EnquiryForm
    ui/                   Buttons, Labels (Eyebrow, Badge), Pic (photo / pictogram frames), Anchor, JsonLd
  data/                   site.ts (services, locations, spaces, amenities, FAQs, contact details),
                          services.ts (service-page content and composition), images.ts (placement map)
  hooks/                  useAutoSteps, useReducedMotion
  lib/                    sx (CSS string -> style object), motion (engine), enquiry, guard, validation, seo, params
  styles/globals.css      design tokens, surface tones, breakpoints, interaction states, entrance keyframes
public/images/            the 17 photographs used by the design
public/branding/          logo and favicons
assets-source/            original logo SVG as downloaded from xavier.ae (not served)
tests/e2e/                Playwright specs
tests/tools/              reference server, screenshot capture, diff, Lighthouse runner
docs/                     audit, reports, deployment guide, screenshots
```

## How the design is preserved

The export keeps almost all layout as inline `style` declarations that read CSS variables. Rather than
re-authoring them, components pass those declaration strings through `sx()`:

```tsx
<h2 style={sx('margin:0;font-size:var(--h2);font-weight:400;line-height:1.15;letter-spacing:-0.03em')}>
```

`sx` parses and caches the string into a React style object (identical on server and client). Tokens, surface
tones (`data-tone="soft|mute|warm|blush|deep|white"`) and the two breakpoints (1199px, 759px) live in
`globals.css`, unchanged from the export. To restyle, change tokens first, declarations second.

## Animation architecture

There are two layers, both taken from the export.

1. **Motion engine (`src/lib/motion.ts`)**, a browser singleton created on first use:
   - **Scroll reveals.** Any element with `data-reveal="words|fade|up|rise|block|tall"` (optional `data-delay` in ms)
     is hidden, then animated once with the Web Animations API when it enters the viewport. A 400ms sweep guarantees
     nothing stays hidden. A `MutationObserver` registers new elements, so reveals work after client-side navigation
     with no per-page code.
   - **Scroll tracks.** A tall element with `data-track` and a sticky child gets its scroll progress as the `--p`
     custom property (0–1) and an optional callback (`getMotion().track(el, fn)`). The horizontal showcase, collage,
     pinned workflow and timeline are all driven by `--p`; nothing intercepts native scrolling.
   - **Wheel smoothing** for fine pointers, cancelled on key/pointer input, route changes and inside overlays.
2. **CSS-only behaviour**: `position: sticky` (sticky text columns, stacked cards), transitions (accordion,
   dropdowns, hover states), and the **first-screen entrance** (`data-enter`, `data-enter-word`). Hero content uses
   CSS keyframes with the same durations, delays and easings as the engine so it starts at first paint instead of
   waiting for JavaScript; that is what keeps the largest contentful paint fast on a server-rendered page.

Mobile (≤759px) and `prefers-reduced-motion` switch every pinned section to normal flow through four CSS variables
(`--pin`, `--stickpos`, `--hsov`, `--stageh`): the showcase becomes a native swipeable strip, the collage becomes
a static three-photo composition, the workflow's tabs switch directly, and reveals become a 200ms fade.

Before hydration, reveal targets are hidden by one CSS rule (`html[data-js]:not([data-motion]) [data-reveal]`) so
server-rendered content does not flash; a head-script timeout and the no-JS case both leave content visible.

| Component | Client-side responsibility |
|---|---|
| `HScroll` | Measures the card row's real overflow (`ResizeObserver` + resize) and sets the track height to `100vh + overflow` |
| `Collage` | Maps progress to one of three stages; eleven photographs move between five slots |
| `ProcessFlow` | Maps progress to the active step; tabs scroll to their step |
| `useAutoSteps` | 4s auto-advance while the section is visible, restart on manual selection |
| `HeroRotator` | 5s cross-fade through three photographs while on screen |
| `Header` | Hide on scroll down / show on scroll up, dropdowns, mobile menu with scroll lock |

All listeners, observers and timers are removed on unmount; the suite runs under React Strict Mode in dev.

## Images

- Photographs are in `public/images/`, named as in the export. `src/data/images.ts` holds, for each placement id
  used in the design, the file, focal point (`object-position`) and designed display size. It is generated from the
  export's placement map; change focal points there.
- `Pic` renders a frame's content: `fill` (cover), `inset` (photograph at its native size on a soft-teal mat, used
  where the original is too small to fill the frame), a pictogram tile, or a numbered step panel.
- Everything goes through `next/image` (WebP, quality 90; 80 for the large first-screen frames), lazy below the
  fold, never upscaled. Hero images are preloaded with high fetch priority.
- The logo is the original from xavier.ae rendered to a transparent PNG by `node tests/tools/render-logo.mjs`
  (source in `assets-source/`). See docs/CONTENT_REVIEW.md, section E.

## Forms

`EnquiryForm` validates on the client (first name, email, phone), then posts JSON to `/api/enquiry`, which
re-validates, applies a same-origin check, honeypot and per-IP rate limit, and delivers through a webhook and/or
Resend email (see `.env.example`). States: idle, sending (button disabled, duplicate submissions blocked),
sent, failed, rate-limited, and not-configured. A success message appears only when the server confirms delivery.
CTAs across the site link to `/find-a-space` with query parameters that preselect the tour toggle, location and
space/service; the enquiry bands on location and service pages are preselected the same way.

## Editing content

| To change | Edit |
|---|---|
| Services, locations, spaces, amenities, FAQs, phone/email/WhatsApp | `src/data/site.ts` |
| Service page copy, tones and section layouts | `src/data/services.ts` |
| Page titles and descriptions | `metadata` / `generateMetadata` in each `app/**/page.tsx` |
| Legal text | `src/components/sections/LegalPage.tsx` |
| Redirects, security headers, image settings | `next.config.ts` |

## Visual comparison against the export

```bash
npm run reference        # serve the original export on :4100 (read-only)
npm run start            # serve the production build on :3000
npm run visual:reference # screenshots of the export  -> docs/visual/reference
npm run visual:next      # screenshots of this site   -> docs/visual/next
npm run visual:diff      # pixel diff + summary       -> docs/visual/diff
node tests/tools/capture-scroll.mjs   # animated sections at matching scroll positions -> docs/visual/scroll
node tests/tools/sections.mjs about 390   # section-by-section height comparison for one route and width
```

## Documentation

- [docs/IMPLEMENTATION_AUDIT.md](docs/IMPLEMENTATION_AUDIT.md) — analysis of the export and migration strategy
- [docs/VISUAL_COMPARISON_REPORT.md](docs/VISUAL_COMPARISON_REPORT.md) — page-by-page fidelity results
- [docs/TEST_REPORT.md](docs/TEST_REPORT.md) — functional, build and performance results
- [docs/CONTENT_REVIEW.md](docs/CONTENT_REVIEW.md) — open business-content questions
- [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) — hosting, environment variables, go-live checklist
