# Deployment guide

The site is a standard Next.js 16 App Router application. Nineteen pages are prerendered at build time;
`/contact`, `/find-a-space` and the two API routes run on the server (they read the query string and deliver
enquiries), so the site needs a Node.js runtime. It cannot be exported as purely static files without losing
the enquiry endpoint.

## Requirements

- Node.js 20.9 or newer (developed on Node 24).
- Outbound HTTPS from the build machine to `fonts.googleapis.com` / `fonts.gstatic.com`: Inter is downloaded
  once at build time and then self-hosted. Nothing is loaded from Google at run time.
- Outbound HTTPS from the server to your webhook and/or `api.resend.com` for enquiry delivery.

## Environment variables

Copy `.env.example` and set the values in the hosting platform (never commit them).

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes | Production origin, e.g. `https://www.xavier.ae`. Drives canonical URLs, `sitemap.xml`, `robots.txt`, Open Graph and structured data. Read at **build** time. |
| `ENQUIRY_WEBHOOK_URL` | one channel required | JSON POST target for enquiries (CRM, Zapier/Make, internal API). |
| `ENQUIRY_WEBHOOK_SECRET` | optional | Sent as `Authorization: Bearer …` to the webhook. |
| `RESEND_API_KEY`, `ENQUIRY_TO_EMAIL`, `ENQUIRY_FROM_EMAIL` | alternative channel | Email delivery through Resend. `ENQUIRY_FROM_EMAIL` must be on a domain verified in Resend; `ENQUIRY_TO_EMAIL` may be a comma-separated list. |
| `NEWSLETTER_WEBHOOK_URL`, `NEWSLETTER_WEBHOOK_SECRET` | optional | Footer sign-up. Without it the form says sign-up is unavailable. |
| `ENQUIRY_RATE_LIMIT` | optional | Submissions allowed per IP per ten minutes (default 5). |

If both enquiry channels are set, both are used and the enquiry counts as sent when at least one accepts it.
With neither set, the form tells the visitor that nothing was sent and shows the email address and phone number.

## Build and run

```bash
npm ci
npm run lint && npm run typecheck
npm run build
npm run start            # serves on port 3000; use `npm run start -- -p 8080` for another port
```

### Vercel (simplest)

Import the repository, set the root directory to `xavier-website`, add the environment variables for the
Production environment and deploy. No further configuration is needed; image optimisation and the route handlers
work out of the box.

### Any Node host (VPS, container, Azure App Service, AWS, etc.)

Run the four commands above behind a reverse proxy (nginx, Caddy, a load balancer) that terminates TLS and
forwards `Host`, `X-Forwarded-Host`, `X-Forwarded-Proto` and `X-Forwarded-For`. The enquiry endpoint uses the
forwarded host for its same-origin check and the forwarded IP for rate limiting. Keep `.next/cache` on a
persistent disk if you can; it stores optimised images.

A process manager example: `pm2 start npm --name xavier -- run start`.

## Go-live checklist

1. Set `NEXT_PUBLIC_SITE_URL` to the final origin and rebuild.
2. Configure an enquiry channel, then send one test enquiry **to an internal address first** (no test enquiries
   were sent to Xavier during development).
3. Supply the approved Privacy Policy and Terms text (CONTENT_REVIEW.md, item A1) and re-enable indexing for those pages.
4. Resolve or accept the open content items in CONTENT_REVIEW.md, section B.
5. Point DNS at the new host. Legacy URLs (`/about.html`, `/spaces.html`, `/gallery.html`, `/contact.html`,
   `/faq.html`, `/findSpace.html`) redirect permanently to their new routes (`next.config.ts`). Add any further
   legacy paths that appear in Search Console after launch.
6. Submit `https://<domain>/sitemap.xml` in Google Search Console.
7. Run `npm test` against a staging build, and check Core Web Vitals on the live URL (PageSpeed Insights).

## Operational notes

- **Rate limiting** is in-memory and per server instance. For multi-instance or serverless deployments add a
  shared limiter, a WAF rule or a CAPTCHA in front of `/api/enquiry` if spam becomes a problem.
- **Security headers** (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) are
  set in `next.config.ts`. A Content-Security-Policy is not set; add one at the proxy or in `next.config.ts` once
  the final set of third-party scripts (analytics, tag manager) is known.
- **Analytics / cookie consent**: none is installed. Add them deliberately, with the privacy policy updated to match.
- **Images** are optimised on demand and cached. Replace a photograph by overwriting the file in `public/images/`
  and, if its dimensions changed, updating its entry in `src/data/images.ts`.
