# Test report

All results below were produced on the final code, on Windows 11, Node 24.22, 26 November 2026.

## Summary

| Check | Command | Result |
|---|---|---|
| ESLint (next/core-web-vitals + typescript) | `npm run lint` | **Pass**, 0 errors, 0 warnings. No rules disabled, no inline suppressions. |
| TypeScript, strict | `npm run typecheck` | **Pass**, 0 errors. No `any`, `@ts-ignore` or `@ts-expect-error` in `src/`. |
| Production build | `npm run build` | **Pass**. Next.js 16.4.6 (Turbopack); 25 routes generated: 19 static/SSG pages, 2 dynamic pages, 2 API routes, sitemap, robots. |
| Functional tests, production | `npm test` | **78 / 78 passed** (52s, 4 workers) against `next build` + `next start`. |
| Functional tests, development | `npm run test:dev` | **78 / 78 passed** (3.2 min, 1 worker) against `next dev` from a cold cache, with React Strict Mode on. |
| Production smoke test | `npm run start` + HTTP checks | **Pass**: all 21 pages, sitemap, robots and favicon return 200; unknown URL returns 404; legacy URL returns 308; API contract as designed. |
| Visual comparison | `tests/tools/capture*.mjs`, `diff.mjs` | 60 / 63 page captures identical in height, ≤0.37% pixel difference; 3 explained. See VISUAL_COMPARISON_REPORT.md. |
| Lighthouse 13.6 | `node tests/tools/lighthouse.mjs` | Performance 92–100, Accessibility 97–100, Best Practices 100, SEO 100. Details below. |

One note on the development run: on the very first dev run with two parallel workers, one test failed once
because the dev server threw an internal `Unexpected end of JSON input` while two workers requested a page that
was still compiling. The test passed 3/3 when repeated and the whole suite passed from a cold cache with a single
worker, which is now the dev-mode setting. It has not occurred against the production build.

## What the 78 tests cover

| Area | Tests | What is asserted |
|---|---|---|
| Every page loads cleanly (`pages.spec.ts`) | 21 | HTTP 200; exactly one `<h1>`; unique `<title>`; meta description; canonical URL; `lang`; header, main and footer landmarks; **every image loads and has alt text**; no `href="#"`, `#/…` or `javascript:` links; after a full scroll no reveal target is left hidden; **no console errors, page errors, failed requests or 4xx/5xx responses**. |
| Responsive overflow (`pages.spec.ts`) | 21 | Each page at **1920, 1440, 1280, 1024, 768, 430, 390 and 360px**: the document never scrolls sideways and no heading, paragraph, link, button, header or footer element extends past the viewport (elements inside deliberate scrollers excluded). 168 page/width combinations. |
| SEO plumbing (`pages.spec.ts`) | 3 | `robots.txt`, `sitemap.xml`, favicon; six legacy URLs redirect; unknown routes and unknown slugs return 404 with a working 404 page; JSON-LD parses and contains no ratings, reviews, prices or opening hours. |
| Desktop navigation (`navigation.spec.ts`) | 4 | Service and location dropdowns open on hover and on keyboard focus, list every item, close on Escape and navigate; all primary links navigate and land at the top; logo and "Find a space" work; header hides on scroll down and returns on scroll up; breadcrumbs; footer links; `mailto:`, `tel:` and WhatsApp links; closing CTA appears only on the pages the design shows it on. |
| CTA preselection (`navigation.spec.ts`) | 2 | "Book a tour" on a location page lands on the form with the tour toggle and that centre selected; service, space and location-plus-space CTAs preselect the right option; on-page enquiry bands are preselected; unknown query values are ignored. |
| Mobile navigation (`navigation.spec.ts`) | 2 | Menu opens with scroll lock, accordions expand and collapse, links navigate and close the menu, Escape closes it; header and form touch targets are at least 40px tall. |
| Enquiry form (`forms.spec.ts`) | 5 | Every field has a label; required, email and phone validation with focus moved to the first invalid field and `aria-invalid` set; intent toggle; location and service selects; **with no delivery channel the real endpoint returns 503 and the visitor is told nothing was sent, with no success message**; loading state, disabled button and **one request only on double submit**; success and reset (mocked response); failure state (mocked response). |
| Enquiry API (`forms.spec.ts`) | 3 | Server-side validation returns the invalid fields (422); malformed bodies, honeypot hits and cross-origin posts are rejected (400); GET is 405; 503 `not_configured` without credentials. |
| Newsletter (`forms.spec.ts`) | 1 | Email validation; honest "no subscription was made" message when not connected. |
| Scroll-driven sections (`interactions.spec.ts`) | 6 | **Horizontal showcase**: stage is sticky, track height equals `100vh + measured overflow`, row offset is proportional to scroll at 0/50/100%, last card fully visible at the end, reverses when scrolling up, re-measures after a viewport resize. **Collage**: five photographs visible in each of three different stages, statement does not move, no photograph overlaps the statement, stage one returns when scrolling back. **Sticky column**: pinned at 128px mid-section, released after the section. **Stacked cards**: pin at 104/118/132/146px (spaces) and 108/124/140/156px (trademark), in order. **Pinned workflow**: progress selects steps in both directions with exactly one panel visible, progress line tracks scroll, tabs work manually, CTA inside the pinned stage is clickable. **Timeline** progress fills. |
| Entrance animations (`interactions.spec.ts`) | 2 | H1 words: 7 spans, 800ms, 20ms stagger, designed easing; lead paragraph 1s / 400ms delay; below-the-fold heading is hidden, splits into words when scrolled to, and returns to plain text afterwards; cards stay hidden until scrolled to, then animate 1500ms with 400/500/600/700ms stagger. |
| Timed and click interactions (`interactions.spec.ts`) | 5 | Hero rotation 0→1→2 with correct opacities; step tabs switch on click, progress bar runs 4s, auto-advance, arrow keys; FAQ accordion `aria-expanded` / `aria-controls`, panel visibility, keyboard toggle, per-service questions; gallery lightbox open, counter, next/previous, arrow keys, focus trap, Escape, focus return, wrap-around, backdrop close, scroll lock; smooth wheel scrolling reaches its target and never traps the page. |
| Client-side navigation (`interactions.spec.ts`) | 1 | After in-app navigation (no reload) the destination's entrance animation runs, the horizontal showcase measures itself and moves, the pinned workflow works, and it all works again after going back; nothing left hidden; no errors. |
| Reduced motion (`interactions.spec.ts`) | 1 | `prefers-reduced-motion`: pinned sections become normal flow, the showcase becomes a native horizontal scroller, the collage shows its static three photographs, nothing stays hidden, the hero does not rotate, the header does not auto-hide. |
| Mobile scroll sections (`interactions.spec.ts`) | 1 | At 390px: showcase is swipeable with no pin runway, collage is static, workflow tabs switch directly and the section has no blank scroll area. |

## Lighthouse (lab measurements)

Lighthouse 13.6.0, headless Chrome, against `next start` on `localhost:3000` (HTTP/1.1, no CDN, no compression
proxy). Mobile runs use Lighthouse's default **simulated Slow 4G (1.6 Mbps, 150ms RTT) with 4× CPU slowdown** on
an emulated Moto G Power; the desktop run uses the desktop preset. "Observed LCP" is the unthrottled value
recorded in the same run. Full reports: `docs/lighthouse/*.json`.

| Page | Perf | A11y | Best practices | SEO | LCP (simulated) | LCP (observed) | CLS | TBT | FCP |
|---|---|---|---|---|---|---|---|---|---|
| Home, desktop | 100 | 100 | 100 | 100 | **0.7s** | 0.23s | 0 | 0ms | 0.2s |
| Home, mobile | 92 | 100 | 100 | 100 | 3.3s | 0.30s | 0 | 40ms | 0.9s |
| EJARI service, mobile | 100 | 97 | 100 | 100 | **0.9s** | 0.25s | 0 | 30ms | 0.9s |
| Al Muteena location, mobile | 93 | 100 | 100 | 100 | 3.2s | 0.31s | 0 | 30ms | 0.9s |
| Gallery, mobile | 94 | 100 | 100 | 100 | 3.1s | 0.19s | 0 | 30ms | 0.8s |
| Contact, mobile | 100 | 100 | 100 | 100 | **0.8s** | 0.28s | 0 | 30ms | 0.8s |

Against the targets in the brief:

- **CLS < 0.1: met** on every page tested (0).
- **LCP < 2.5s: met on desktop and on text-led pages on throttled mobile; not met on image-led pages under
  simulated Slow 4G** (home 3.3s, location 3.2s, gallery 3.1s). There the largest element is the hero photograph
  (48–68 KB after optimisation), which the simulation queues behind the font and scripts on a 1.6 Mbps link over
  HTTP/1.1. Unthrottled, the same pages measure 0.19–0.31s. A production host with HTTP/2 or HTTP/3 and a CDN
  should do better than this lab figure, but that has not been measured, so it is not claimed.
- **INP < 200ms: not measurable in the lab** (it needs real user interactions). Total Blocking Time, the lab proxy,
  is 0–40ms, and no long task was reported during the scripted interactions. Confirm with field data (CrUX /
  Search Console) after launch.

Work done to get here: first-screen entrance animations moved from JavaScript to CSS (the simulated mobile LCP of
text-led pages went from 3.0s to 0.8s, and observed LCP from about 1.5s to 0.3s), hero image preloaded with
`fetchpriority="high"`, rotation images 2 and 3 deferred until after load, tighter `sizes` hints, WebP at
display size, Inter self-hosted with `font-display: swap`, lazy loading below the fold, and client components
limited to interactive islands. JavaScript transferred on a first visit is 161–180 KB (compressed).

### The one remaining accessibility flag

Lighthouse reports insufficient contrast (2.3:1) for the large crimson step numeral ("01", "02", "03") on the
deep-teal panels of the EJARI, Business Setup and PRO process sections. It is the design's colour pairing, the
numeral is decorative (the step number is repeated in the adjacent text and the numeral is `aria-hidden`), and
large-text contrast would need 3:1. It was left as designed rather than recoloured. If Xavier wants a clean 100,
changing `numColor` in `ServiceView.tsx` to teal `#58CBC0` (4.5:1) or white fixes it.

Two issues Lighthouse found earlier were fixed: dimmed inactive process steps (2.8:1, now 5.1:1) and a skipped
heading level on the contact and find-a-space pages.

## Accessibility checks beyond Lighthouse

- Keyboard: skip link; dropdowns open on focus and close on Escape; mobile menu closes on Escape; accordion buttons
  with `aria-expanded` and `aria-controls`; tabs with `role="tab"` / `aria-selected`; lightbox is a modal dialog
  with focus trap and focus return. Covered by the tests above.
- Visible focus: `:focus-visible` outline (2px, deep teal; teal on dark surfaces) on every interactive element.
- Forms: every control labelled; errors announced with `role="alert"` and linked with `aria-describedby`.
- Motion: `prefers-reduced-motion` respected (tested).
- Not done: manual screen-reader testing (NVDA / VoiceOver) and a full WCAG audit.

## Manual checks

- Compared screenshots of the original and the build side by side (home desktop and mobile, footer, contact,
  trademark service on mobile, collage, workflow, horizontal showcase). No difference other than the restored logo.
- Confirmed in the built HTML that no prototype strings remain (`prototype`, `Image needed`, `data-screen-label`,
  `hint-size`, `sc-host`: none).
- Confirmed security headers are served and `X-Powered-By` is absent.

## Not tested

- Real enquiry delivery: no credentials were supplied and no test enquiry was sent to Xavier. The delivery code
  path (webhook / Resend) is exercised only up to the "not configured" branch; the success path is tested with a
  mocked response. Send one enquiry to an internal address after configuring a channel.
- Browsers other than Chromium; real devices; real network conditions.
- Rate limiting under load (logic is simple and in-memory; see DEPLOYMENT_GUIDE.md).
- Tablet-width mid-scroll states of the pinned sections (desktop and mobile behaviour are tested).

## Reproduce

```bash
npm install && npx playwright install chromium
npm run lint && npm run typecheck
npm test                 # stop any `npm run start` first: this command rebuilds .next
npm run test:dev
npm run build && npm run start
node tests/tools/lighthouse.mjs          # needs Chrome installed; server on :3000
```
