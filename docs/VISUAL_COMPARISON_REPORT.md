# Visual comparison report

Comparison of the Next.js production build against the original Claude Design export, both running locally.

## Method

- **Reference**: the unmodified export, served read-only by `tests/tools/serve-reference.mjs` on `:4100`
  (it is runnable: the dc runtime loads React from unpkg and renders the prototype in the browser).
- **Subject**: `next build` + `next start` on `:3000`.
- **Tool**: Playwright 1.65 / Chromium, device scale factor 1, identical viewports on both sides.
- **Viewports**: desktop 1440×900, tablet 1024×768, mobile 390×844. All 21 pages at each = 63 full-page pairs.
- **Stable state**: each page is scrolled top to bottom first so every scroll-triggered reveal has fired and lazy
  images are loaded, then returned to the top and left to settle for 2.6s. Timers of 3.5s or longer (hero
  rotation, auto-advancing tabs) are frozen on both sides so both show the first hero image and the first tab.
- **Diff**: `pixelmatch` (threshold 0.15, anti-aliasing ignored) plus a comparison of total page height, which is a
  sensitive check on spacing, wrapping and section order. A section-by-section height tool
  (`tests/tools/sections.mjs`) was used to locate any difference.
- **Animated sections**: 19 additional viewport screenshots taken at the same scroll progress through the same
  scroll track on both sides (`tests/tools/capture-scroll.mjs`).
- **By eye**: side-by-side crops of the home page (desktop and mobile), footer, contact page, a service page on
  mobile, the collage, the pinned workflow and the horizontal showcase were inspected in addition to the numbers.

Screenshots: `docs/visual/reference/`, `docs/visual/next/`, `docs/visual/diff/` (each with `desktop/`, `tablet/`,
`mobile/`), and `docs/visual/scroll/{reference,next,diff}/`. Raw numbers: `docs/visual/diff/summary.json`,
`docs/visual/scroll/summary.json`.

## Result in one paragraph

**60 of 63 full-page captures have exactly the same page height as the original, to the pixel**, with
0.03–0.37% of pixels differing. The remaining three are the two legal pages, where one sentence of prototype
wording was deliberately removed. All 19 animated-section captures match (0–0.38%). Every pixel difference that was
inspected falls into three explained categories: the restored logo, re-encoded photographs, and the removed
sentence. No unexplained layout, typography, colour or spacing difference was found. This is a measured
comparison at three widths, not a claim of pixel-perfection at every width; five further widths were checked
for overflow and breakpoints by the functional tests rather than by screenshot diff.

## Page-by-page results

Height Δ is Next.js minus original, in px. "Diff" is the share of differing pixels.

| Page | Route | Desktop 1440 | Tablet 1024 | Mobile 390 |
|---|---|---|---|---|
| Home | `/` | Δ0 · 0.03% | Δ0 · 0.08% | Δ0 · 0.16% |
| About | `/about` | Δ0 · 0.06% | Δ0 · 0.10% | Δ0 · 0.26% |
| Spaces | `/spaces` | Δ0 · 0.05% | Δ0 · 0.10% | Δ0 · 0.09% |
| Business services | `/services` | Δ0 · 0.06% | Δ0 · 0.10% | Δ0 · 0.17% |
| EJARI Services | `/services/ejari` | Δ0 · 0.04% | Δ0 · 0.07% | Δ0 · 0.10% |
| Corporate Services | `/services/corporate` | Δ0 · 0.04% | Δ0 · 0.07% | Δ0 · 0.08% |
| PRO Services | `/services/pro` | Δ0 · 0.04% | Δ0 · 0.07% | Δ0 · 0.06% |
| Business Setup | `/services/business-setup` | Δ0 · 0.03% | Δ0 · 0.07% | Δ0 · 0.12% |
| Trademark Registration | `/services/trademark-registration` | Δ0 · 0.04% | Δ0 · 0.09% | Δ0 · 0.07% |
| Locations | `/locations` | Δ0 · 0.13% | Δ0 · 0.18% | Δ0 · 0.28% |
| Al Muteena | `/locations/al-muteena` | Δ0 · 0.08% | Δ0 · 0.09% | Δ0 · 0.19% |
| Alsaqar Business Tower | `/locations/alsaqar-business-tower` | Δ0 · 0.07% | Δ0 · 0.09% | Δ0 · 0.19% |
| Ibn Battuta Gate | `/locations/ibn-battuta-gate` | Δ0 · 0.07% | Δ0 · 0.09% | Δ0 · 0.15% |
| Al Khabeesi | `/locations/al-khabeesi` | Δ0 · 0.08% | Δ0 · 0.09% | Δ0 · 0.13% |
| Al Mashriq | `/locations/al-mashriq` | Δ0 · 0.06% | Δ0 · 0.09% | Δ0 · 0.11% |
| Gallery | `/gallery` | Δ0 · 0.07% | Δ0 · 0.16% | Δ0 · 0.37% |
| Contact | `/contact` | Δ0 · 0.17% | Δ0 · 0.17% | Δ0 · 0.24% |
| Find a space | `/find-a-space` | Δ0 · 0.12% | Δ0 · 0.15% | Δ0 · 0.19% |
| FAQ | `/faq` | Δ0 · 0.13% | Δ0 · 0.21% | Δ0 · 0.28% |
| Privacy Policy | `/privacy` | Δ0 · 0.19% | Δ0 · 0.27% | **Δ−22** · 6.23% |
| Terms & Conditions | `/terms` | **Δ−24** · 4.93% | Δ0 · 0.27% | **Δ−22** · 6.23% |

The larger percentages on the legal pages are the removed sentence shifting everything below it up by one line;
the content is otherwise identical.

## Animated sections at equivalent scroll positions (desktop)

| Section | Position | Diff |
|---|---|---|
| Home horizontal showcase | start / 50% / end | 0.13% / 0% / 0% |
| Home photo collage | stage 1 / 2 / 3 | 0.04% / 0.01% / 0.01% |
| Locations horizontal showcase | 60% | 0.38% |
| Gallery horizontal showcase | 40% | 0.14% |
| EJARI pinned workflow | step 1 / 2 / 3 | 0.16% / 0.02% / 0.03% |
| Business Setup pinned workflow | step 2 | 0.16% |
| About sticky text + scrolling media | 700px / 1500px into the section | 0.21% / 0.14% |
| Corporate sticky areas of assistance | 500px in | 0.13% |
| Spaces stacked cards | card 2 / card 4 pinned | 0.14% / 0% |
| Trademark stacked cards | card 3 pinned | 0.13% |
| PRO timeline | in view | 0.13% |

Values around 0.13% are the header logo (visible whenever the header is on screen). The collage shows the same
five photographs in the same slots at each stage, with the statement in the same position; the horizontal rows are
at the same offset with the same progress-bar fill; the workflow shows the same active step and panel.

## Differences found, and what was done

| # | Difference | Cause | Action |
|---|---|---|---|
| 1 | **Logo blank in the original, present in Next.js** (header, mobile menu, footer) | The export's `001-xavier-logo-horizontal.svg` had its embedded image data stripped (10 KB instead of 688 KB), so it renders nothing when the export runs outside Claude Design. | Deliberate. Restored from the identical original on xavier.ae, same aspect ratio, same slot (160/128px header, 180/140px footer). This accounts for most of the 0.03–0.2% diffs. |
| 2 | Location pages were 37–74px taller on mobile | In the export the "At this centre" heading is written to include the centre name, but a duplicate `name` attribute on the import means it actually renders "Workspace and facilities." | **Fixed** to match what the approved design renders. Heights now match exactly. To use the longer heading instead, change one line in `src/app/locations/[slug]/page.tsx`. |
| 3 | Footer 9px taller on some mobile pages in the first run | Artefact of swapping the logo file while the first capture was running (a broken image falls back to alt-text height). | Not a real difference; gone after rebuild and recapture. |
| 4 | Photographs differ by a few percent of their own pixels | `next/image` re-encodes to WebP (quality 90; 80 for the large hero frame) at the displayed size, while the export scales the original file in the browser. | Accepted. Crops, focal points and sizes are identical; no visible quality loss on inspection. |
| 5 | Legal pages one line shorter | "No legal wording has been written or altered for this prototype." removed as prototype-only wording. | Deliberate (CONTENT_REVIEW.md, section D). |
| 6 | Inactive process steps: secondary text slightly darker | At the designed 62% dimming, 13px secondary text measured 2.8:1 contrast. The dimming is kept; the secondary text uses the primary text colour while dimmed (5.1:1). | Deliberate accessibility fix. Affects inactive steps on the home "How to get started" tabs and the EJARI / Business Setup workflow. Visible in the ejari/business-setup workflow diffs (0.02–0.16%). |
| 7 | Error wording in the form and newsletter when not connected | Prototype wording replaced. | Deliberate; only shown in that state. |

Nothing else differed. In particular: section order, hero compositions, typography (Inter with optical sizing,
same weights, sizes, line heights and tracking), container widths and guide lines, grid dimensions, staggered card
offsets, section backgrounds and tone pairings, borders, radii, shadows, badges and eyebrows, icons, buttons,
header and footer are all unchanged, as the zero height deltas and sub-0.4% diffs show.

## Things the screenshots cannot show, verified by test instead

- **Motion timing**: reveal durations, delays, easings and stagger are asserted against the designed values
  (`tests/e2e/interactions.spec.ts`), for both the engine-driven reveals and the CSS first-screen entrance.
- **Scroll behaviour in both directions**, pin/release points, resize re-measurement, hero rotation, auto-advancing
  tabs, accordion, lightbox, dropdowns, mobile menu, header auto-hide: see TEST_REPORT.md.
- **Other widths**: 1920, 1280, 768, 430 and 360px were checked on every page for horizontal overflow and escaping
  content, not by screenshot diff.

## Intentional behavioural differences from the prototype

| Area | Prototype | Next.js site | Why |
|---|---|---|---|
| First-screen entrance | Starts after the runtime has loaded and rendered | Starts at first paint, in CSS, with the same durations/delays/easing; keyframes start at 1% opacity instead of 0 | The page is server-rendered; waiting for hydration delayed the largest contentful paint by about 1.5s |
| Page H1 words | Wrapper spans removed when the animation ends | Word spans stay in the markup | Server-rendered words; wrapping is identical (zero height delta on every page) |
| Hero rotation images | All three in the DOM at once | Images 2 and 3 are added 1.2s after load | Keeps them from competing with the first image; rotation still starts at 5s |
| Unknown URLs | Fall back to the home page | 404 page | Correct HTTP behaviour |
| Route persistence | Last route restored from `localStorage` | Not carried over | Prototype convenience only |
| Form submit | Simulated 900ms delay and a design-tool switch for the outcome | Real request to `/api/enquiry` | Production behaviour |
| Tabs | All tabs in the tab order | Home step tabs use arrow-key navigation with a roving tab stop | ARIA tabs pattern |
| Lightbox | Esc / arrows, focus return | Same, plus a focus trap | Accessibility |

## Limitations

- Screenshot comparison was done in Chromium only. Safari and Firefox were not tested. `text-wrap: balance`,
  `scrollbar-gutter` and `overflow: clip` (all used by the export) are supported by current versions of both, but
  line breaks in balanced headings may differ slightly from Chromium, exactly as they would for the original.
- Full-page screenshots show pinned sections in their start state; the mid-scroll states are covered by the 19
  scroll-position captures on desktop only. Tablet mid-scroll states were not captured.
- Hover and focus states were verified by rule (the same declarations, as utility classes) and by test, not by
  screenshot.
- The reference needs internet access (unpkg, Google Fonts) to render.
