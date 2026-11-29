# Content review — open items for Xavier

Nothing below was resolved by guessing. Each item is published exactly as the approved design export worded it
(or is held back), and needs a decision from Xavier before or shortly after launch.

## A. Must be resolved before launch

| # | Item | Where | Current state | What is needed |
|---|---|---|---|---|
| A1 | **Privacy Policy and Terms & Conditions text** | `/privacy`, `/terms` | Pages say "Approved legal text pending" and are `noindex` and left out of the sitemap. No legal wording was written. | Xavier's approved legal text (the brief says it must be carried over unchanged from the existing site once verified). Paste into `src/components/sections/LegalPage.tsx`, then remove `index: false` in the two page files and add the routes to `src/app/sitemap.ts`. |
| A2 | **Enquiry delivery** | every form | No email/CRM credentials were supplied. The form validates and posts to `/api/enquiry`, which answers "not configured"; the visitor sees "Online enquiries are not available right now, so nothing was sent" with the email and phone. No success message is shown. | A webhook URL or Resend credentials (see `.env.example`), plus the inbox that should receive enquiries. |
| A3 | **Newsletter sign-up** | footer | Same pattern: reports that sign-up is unavailable until `NEWSLETTER_WEBHOOK_URL` is set. | A list provider endpoint, or a decision to remove the field. |

## B. Business facts flagged as unverified in the source material

| # | Item | Where | Published wording | Question for Xavier |
|---|---|---|---|---|
| B1 | **Alsaqar Business Tower floors** | location data | "Alsaqar Business Tower, Sheikh Zayed Road" (no floors) | The old site lists the 5th, 27th, 30th and 35th floors inconsistently across pages. Which floors are correct? |
| B2 | **Al Mashriq floors** | location data | "Al Mashriq Building, Al Souq Al Kabir, Bur Dubai" (no floors) | Old headings list floors 1–4 while descriptions omit the fourth. Which is correct? |
| B3 | **Al Muteena building name** | location data and image alt text | Address says "BN Complex (Burj Al Nahar Complex)"; the photograph's alt text says "BN Complex (Burj Nahar Mall)". Description: "the complex identified on the existing site as the Nesto Hypermarket building." | Confirm the official building name and whether the Nesto reference should stay. The two spellings come from the export and were not harmonised. |
| B4 | **Map pins** | location pages | "Open in Maps" runs a text search for the address; the page states "The exact pin is to be verified." | Verified Google Maps links (or coordinates) for each centre. Until then no map embed or geo-coordinates are published. |
| B5 | **Opening hours, directions, branch phone numbers** | location pages | Not published. "Contact details are shared across Xavier's centres." | Supply if they should be shown. |
| B6 | **Alsaqar photograph** | home, locations, gallery | The image is a terrace view of the Sheikh Zayed Road skyline, with alt text "…shown for Alsaqar Business Tower". | An exterior photograph of the tower itself would be more accurate. |
| B7 | **Service scope** | all five service pages | Each page carries a "To be confirmed with Xavier" note (fees, document lists, departments covered, guarantee disclaimers). Copy explains each service generally and promises nothing. | Confirm the actual scope per service so the notes can be replaced with real detail. The corporate-services note in particular reads as an internal caveat ("The specific corporate services Xavier provides are to be confirmed"). |
| B8 | **Coworking, executive suites, virtual offices** | `/spaces` and the form | Listed as enquiry-only options ("also advertised by Xavier"). | Confirm that these products are currently offered. |
| B9 | **Amenities per centre** | home, about, spaces, location pages | "Cleaning and parking are also advertised. Confirm what is available at your chosen centre." | Per-centre amenity list, and whether office access is 24/7. |
| B10 | **"Operating in Dubai since July 2021"** and "5 advertised locations" | home hero | Published as in the export (source: existing site). | Confirm the start date. |
| B11 | **Company spelling** | sitewide | Text uses "Xavier Business Centre"; the logo itself reads "BUSINESS CENTER". The brief says to preserve the logo's spelling in the logo and use "Centre" in copy. | Confirm this is intended. |

## C. Content intentionally absent

- **Community logos**: the home page "Member of our community" strip uses the five logo files served by the live
  site, which are Logoipsum placeholder marks rather than real member companies. Supply approved client logos (and
  permission to show them) and replace the entries in `COMMUNITY_LOGOS` (`src/data/site.ts`) before launch.
- **Testimonials**: the old site attributes reviews to three named customers, but no approved review text was
  supplied. The final design has no testimonial section, and none was added. No ratings or review markup are published.
- **Pricing, processing times, guarantees, government affiliations**: none stated anywhere.
- **Team profiles, statistics, client logos**: none.

## D. Wording changed from the export (prototype language only)

| Export wording | Site wording | Reason |
|---|---|---|
| "This prototype is not connected to an enquiry service yet, so nothing was sent. To reach Xavier now:" | "Online enquiries are not available right now, so nothing was sent. To reach Xavier now:" | Shown only while no delivery channel is configured. |
| "Newsletter sign-up is not connected in this prototype, so no subscription was made." | "Newsletter sign-up is not available yet, so no subscription was made." | Same. |
| "…will be carried over to this page unchanged once verified. No legal wording has been written or altered for this prototype." | "…will be carried over to this page unchanged once verified." | Removed the reference to a prototype. |

Everything else is the export's copy, character for character.

## E. Brand assets

- **Logo**: the logo file inside the export (`assets/img/001-xavier-logo-horizontal.svg`) had lost its embedded
  image data and rendered blank. The identical original was re-downloaded from `https://www.xavier.ae/assets/images/logo.svg`
  (kept in `assets-source/`) and rendered to a transparent PNG. It is not a true vector file. A vector logo
  (AI/EPS/PDF or path-based SVG) from Xavier would be sharper and smaller.
- **`assets/xavier-logo.png`** (stacked logo, 1448×1086) is present in the export folder but is not used by the
  final design and shows visible edge artefacts; it was not used.
- **Photography**: 17 photographs, most 370–770px wide. Larger originals would let the "inset" frames (reception,
  private office, meeting room) fill their frames. Large offices, all five services and the location facility
  tiles use pictograms because no approved photograph exists.
- **Service process photographs**: the "Process" section of each service page shows one photograph per step
  (`190`–`203` in `src/data/images.ts`, plus `150`). These are illustrative stock photographs under the Pexels
  License and show neither Xavier premises nor Xavier staff. Replace them with approved photography when available
  (`stepPhotos` in `src/data/services.ts`).
