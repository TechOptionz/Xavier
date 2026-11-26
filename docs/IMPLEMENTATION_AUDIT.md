# Implementation audit — Claude Design export

Audit of the design export in the parent directory (`Xavier Website Redesign Review/`), carried out before any
implementation code was written. The export was not modified at any point; the Next.js project lives entirely in
`xavier-website/`.

## 1. What the export is

| Item | Finding |
|---|---|
| Framework | Claude Design "dc" runtime (`support.js`, 1,911 lines, generated). It loads React 18.3.1 and ReactDOM from unpkg at run time and compiles HTML templates (`*.dc.html`) into React components in the browser. There is no build step, package.json or bundler. |
| Entry point | `Xavier Website.dc.html` (root shell: header, mobile menu, router, closing CTA, footer, WhatsApp button). |
| Routing | Hash routes (`#/about`) handled in the root component, with `localStorage` route persistence (prototype convenience). |
| Templates | 20 component files (`X*.dc.html`): `<x-dc>` template + a `class Component extends DCLogic` script. Template syntax: `{{ value }}`, `<sc-if>`, `<sc-for>`, `<dc-import>`, `style-hover` / `style-active` / `style-focus`. |
| Styling | One global stylesheet, `xavier.css` (56 lines): brand palette, type/spacing tokens, surface tones (`data-tone`), two breakpoints, a few child-hover rules. **All layout is inline `style` attributes** that read those tokens. No Tailwind, no CSS modules. |
| Scripts | `xavier.js` (shared data + motion engine), `xavier-services.js` (service-page content), `xavier-images.js` (image placement map generated from `uploads/IMAGE_PLACEMENT_MAP.json`). |
| Fonts | Inter (variable, optical-size axis 14–32, weights 300–600) from Google Fonts. |
| Icons | Hand-drawn inline SVG paths (15 pictograms in `XImg`, 12 in `xavier-services.js`, plus arrows/chevrons). No icon library. |
| Animation library | None. Custom engine in `xavier.js` built on the Web Animations API, `IntersectionObserver`, `position: sticky` and CSS custom properties. |
| Runs standalone? | Yes, from any static file server (needs network access to unpkg and Google Fonts). Served read-only by `tests/tools/serve-reference.mjs` for the baselines. |

## 2. Page inventory (21 routes)

| # | Prototype route | Template | Next.js route |
|---|---|---|---|
| 1 | `#/` | XHome | `/` |
| 2 | `#/about` | XAbout | `/about` |
| 3 | `#/spaces` | XSpaces | `/spaces` |
| 4 | `#/services` | XServices | `/services` |
| 5–9 | `#/services/{ejari, corporate, pro, business-setup, trademark-registration}` | XService | `/services/[slug]` |
| 10 | `#/locations` | XLocations | `/locations` |
| 11–15 | `#/locations/{al-muteena, alsaqar-business-tower, ibn-battuta-gate, al-khabeesi, al-mashriq}` | XLocation | `/locations/[slug]` |
| 16 | `#/gallery` | XGallery | `/gallery` |
| 17 | `#/contact` | XContact (mode contact) | `/contact` |
| 18 | `#/find-a-space` (also `?intent=tour`, `?location=`, `?space=`) | XContact (mode find) | `/find-a-space` |
| 19 | `#/faq` | XFaq | `/faq` |
| 20 | `#/privacy` | XLegal | `/privacy` |
| 21 | `#/terms` | XLegal | `/terms` |

The brief expected "approximately 18 pages"; the export contains 21 (FAQ and the two legal pages are extra).
"Book a tour" is not a separate page: it is `/find-a-space?intent=tour`, which preselects the tour toggle in the form.
Unknown hash routes fell back to the home page in the prototype; the Next.js site returns a real 404 page instead.

## 3. Components in the export and their Next.js counterparts

| Export | Purpose | Next.js | Rendering |
|---|---|---|---|
| Root shell | Header, dropdowns, mobile menu, auto-hide, router | `components/navigation/Header.tsx`, `app/layout.tsx` | Header client, layout server |
| Root shell | Footer + newsletter | `components/layout/Footer.tsx`, `NewsletterForm.tsx` | server + client island |
| Root shell | Closing CTA (hidden on some routes) | `app/layout.tsx` + `components/layout/ClosingCta.tsx` | server content behind a client gate |
| XImg | Photo (fill / inset), pictogram tile, numbered panel | `components/ui/Pic.tsx` | server |
| XHero | Inner-page hero (single / strip / cluster / compact) | `components/sections/PageHero.tsx` | server |
| XHome | Home sections, hero rotation, step tabs | `app/page.tsx`, `HeroRotator.tsx`, `HomeSteps.tsx` | server + client islands |
| XHScroll | Pinned horizontal showcase | `components/sections/HScroll.tsx` | client |
| XCollage | Scroll-driven photo collage | `components/sections/Collage.tsx` | client |
| XSticky | Sticky text + scrolling media | `components/sections/StickySplit.tsx` | server (CSS sticky) |
| XAmenities | Amenities split | `components/sections/Amenities.tsx` | server |
| XLocGrid | Location cards / list | `components/locations/LocGrid.tsx` | server |
| XFaqList | Accordion | `components/sections/FaqList.tsx` | client |
| XBand | Contact details + form | `components/sections/EnquiryBand.tsx` | server |
| XForm | Enquiry form | `components/forms/EnquiryForm.tsx` + `app/api/enquiry` | client + route handler |
| XService | Service detail (5 compositions from data) | `components/services/ServiceView.tsx`, `ServiceProcess.tsx` | server + client islands |
| XSpaces, XAbout, XLocations, XLocation, XGallery, XContact, XFaq, XLegal, XServices | Pages | `app/**/page.tsx` (+ `gallery/GalleryGrid.tsx`, `sections/LegalPage.tsx`) | server (+ gallery client island) |

## 4. Design tokens (final, as used in the export)

- Palette: teal `#58CBC0`, crimson `#F3385F`, deep teal `#19515E`, soft teal `#E0F3EF`, muted teal `#C4E6E1`,
  warm off-white `#FAF9F6`, soft blush `#FCEEF1`, white `#FFFFFF`, ink `#1B1117`. Supporting neutrals: body `#212529`,
  secondary text `#60565C`, WhatsApp green `#00E785`. This matches the approved palette; the old dark-plum theme in
  `uploads/DESIGN_SYSTEM.md` is **not** used anywhere in the export and was not restored.
- Crimson buttons use ink labels (`--on-crimson: #1B1117`) for AA contrast. This was a design-tool toggle
  ("Ink (AA)" / "White") with ink as the default; the default is kept.
- Surface tones via `data-tone`: white, soft, mute, warm, blush, deep. Each sets `--s-bg/-fg/-sub/-line/-link/-out`.
- Type scale (desktop → ≤1199px → ≤759px): h1 72/56/36, h1 small 60/44/34, h2 48/40/32, h3 40/34/28, h4 24/22/20,
  body 16/15/15, small 14/13/13, caption 12/11/11. Headings are weight 400 with −0.03em tracking.
- Breakpoints: 1199px (tablet: header switches to the mobile menu, 4-column grids become 2) and 759px (mobile:
  single column, scroll-pinned sections switch off through `--pin`, `--stickpos`, `--hsov`, `--stageh`).
- Container: max-width 1280px, gutters 40/24/12px, section padding 100/80/60px, header height 84px.

All of this is carried over verbatim in `src/styles/globals.css`.

## 5. Animation inventory

| Type | Where | Mechanism in the export | Values |
|---|---|---|---|
| Word-by-word heading reveal | every `h1`/`h2` with `data-reveal="words"` | text split into inline-block spans, Web Animations | 800ms, 20ms stagger, +100ms base delay, `cubic-bezier(.6,0,.4,1)`, 5px rise + 3px blur |
| Fade / up / rise / block / tall | `data-reveal` | Web Animations on first intersection | 1000ms `cubic-bezier(.22,1,.36,1)`; offsets 0/10/20/40px; `tall` = 150px (40px on mobile), 1500ms `cubic-bezier(.19,1,.22,1)`; per-element `data-delay` staggers |
| Reveal trigger | all | `IntersectionObserver` (≥35% visible or ≥120px) plus a 400ms sweep as failsafe | content above the viewport is shown instantly |
| Horizontal showcase | home (services), services, locations, gallery | sticky 100vh stage; track height = `100vh + overflow`; row `translate3d(-p × dist)` | distance measured from the row's real overflow with a `ResizeObserver`; progress bar bound to `--p` |
| Photo collage | home | sticky stage in a 300vh track; three stages; 11 photos across five slots | position/size 1s spring, opacity .7s; stage ticks |
| Sticky text + scrolling media | about, location pages, corporate service | `position: sticky; top: 128px` | releases at the section end |
| Stacked cards | spaces (4), trademark service (4) | `position: sticky` with increasing `top` (104+14i / 108+16i px) | — |
| Scroll-controlled workflow | EJARI and business-setup services | sticky stage in a 250vh track; progress selects 1 of 3 steps; vertical progress line; panel cross-fade .8s | tabs scroll to their step |
| Timeline progress | PRO service | `--p` from viewport position (`data-track="view"`) | — |
| Auto-advancing tabs | home "How to get started" | 4s timer while ≥35% visible; progress bar `width 4s` | manual select restarts the timer |
| Hero rotation | home | 3 photographs, 5s interval while visible, opacity .9s | — |
| FAQ accordion | home, spaces, faq, services | `grid-template-rows 0fr→1fr`, .4s | first item open |
| Header | all | hides after 120px on scroll down (`translateY(-90px)`, .3s), returns on scroll up | — |
| Dropdowns | header | opacity + `scale(.98→1)`, .24s back-ease | hover and focus |
| Mobile menu | ≤1199px | 300ms fade/slide, items stagger 40ms | scroll lock |
| Smooth scrolling | fine pointers | Lenis-style wheel interpolation (factor .12) | off for touch, reduced motion and inside overlays |
| Buttons / links | all | chevron grows a shaft and nudges 2px; press scale .98 | .4s |
| Gallery lightbox | gallery | modal with previous/next, counter, Esc/arrow keys | focus returns to the opening tile |

There are **no testimonial sliders** in the export (the content brief said to hide testimonials until approved
review text exists), so none was built. Reduced motion: the export sets `html[data-reduce]`, which turns every
pinned section into normal flow; reveals become a 200ms fade.

## 6. Images

- `assets/img/`: 17 photographs (15 JPG, 2 WebP), the horizontal logo SVG and two favicon PNGs. These are the
  assets the final export actually renders.
- `uploads/`: the same files plus four photographs the final design does **not** place (`080-about-dubai-coastline-aerial`,
  `170-support-dubai-marina-dusk`, `171-support-dubai-skyline-haze-strip`, `190-extra-downtown-dubai-sunset-square`),
  the favicon mark SVG, a 512px favicon, and the planning documents. The unused photographs were left out, following
  the rule that the latest export is the source of truth for placements.
- `xavier-images.js` holds 152 placements (focal point `object-position`, designed display size) over 18 files.
  It was converted mechanically to `src/data/images.ts`; no focal point was retyped by hand.
- Most photographs are small originals (370–770px wide). The export respects this with an "inset" mode that shows
  a photograph at its native size on a soft-teal mat instead of upscaling it. That behaviour is preserved.
- Several frames intentionally show pictograms where no approved photograph exists (large offices, every service,
  location facility tiles). These are part of the final design, not missing images.

## 7. Development-only material found (not shipped)

- Design-tool props on the root component: "Form response" (Not connected / Success / Failure), "crimsonLabel",
  "smoothScroll", "headerAutoHide". Defaults kept; the form-response switch is replaced by a real endpoint.
- `data-screen-label`, `hint-size`, `hint-placeholder-*`, `data-dc-tpl` attributes.
- `localStorage` route persistence.
- Prototype wording: "This prototype is not connected to an enquiry service…", "Newsletter sign-up is not connected in
  this prototype…", "No legal wording has been written or altered for this prototype." Replaced with customer-facing
  wording (see CONTENT_REVIEW.md).
- Unused placeholder strings (`img: 'Image needed: …'`, `wide: …`) in `xavier-services.js`.

## 8. Migration strategy

1. **Keep the styles verbatim.** Because the export's layout is inline declarations over CSS variables, components
   carry those declaration strings unchanged through a tiny cached helper, `sx()` (`src/lib/sx.ts`), which turns a
   CSS string into a React style object. `xavier.css` is ported as-is to `globals.css`. Nothing was translated to
   Tailwind, since re-authoring several hundred declarations would only add risk of visual drift.
2. **Port the motion engine, do not replace it.** `xavier.js` became `src/lib/motion.ts` (typed, same constants).
   No animation library was added.
3. **Server components by default.** Client components only where there is state or browser APIs: header, FAQ,
   forms, hero rotator, step tabs, horizontal showcase, collage, workflow, gallery.
4. **Real routes.** Hash routes became App Router routes; service and location pages are statically generated
   from data with `generateStaticParams`. Query-string preselection (`intent`, `location`, `space`) is read on the server.
5. **Hover/active/focus states** declared with `style-hover` etc. became eight small utility classes in `globals.css`.
6. **Images** go through `next/image` with the same `object-fit`/`object-position`; quality 90, never upscaled.
7. **Semantics tightened without visual change**: real `<nav>` landmarks, list markup, tab/accordion ARIA, focus trap
   in the lightbox, skip link.

## 9. Limitations

- The export renders entirely on the client, so it has no first-paint state to compare; the Next.js site is
  server-rendered and hides reveal targets before hydration to avoid a flash (see README, "Animation architecture").
- The dc runtime wraps every imported component in an extra `<div class="sc-host">` and interpolated text in
  `<span class="sc-interp">`. These wrappers have no styling and were not reproduced.
- Photographs are re-encoded by the Next.js image optimiser (WebP, quality 90), so pixels inside photographs are
  not byte-identical to the export even where layout is.
- Business content gaps flagged in the export itself remain open: see CONTENT_REVIEW.md.
