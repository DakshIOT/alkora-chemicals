# Alkora Chemicals — Next.js Website

Client website for **ALKORA CHEMICALS** (Alkyd, Epoxy and Polyester Resins + Amine Hardeners), built into the Resynova Classic theme design/motion system with Alkora content from `Website_Flow.xlsx`. **No prices, GST, checkout or payment** — a request-a-quote / enquiry-cart system throughout.

## GitHub & live site
- Repository: https://github.com/DakshIOT/alkora-chemicals (public)
- Live (GitHub Pages): https://dakshiot.github.io/alkora-chemicals/
- Every push to `main` runs `.github/workflows/deploy-pages.yml`: static export
  (`GITHUB_PAGES=true`, `NEXT_PUBLIC_BASE_PATH=/alkora-chemicals`,
  `NEXT_PUBLIC_SITE_URL=https://dakshiot.github.io/alkora-chemicals`) deployed
  to GitHub Pages. Raw asset URLs (images/videos) are prefixed via
  `lib/base.ts` (`asset()`); normal local/server builds are unaffected.
  When the client domain is connected, point it at the host and update
  `SITE.url` / the workflow env accordingly.

## Stack
- Next.js 15 (App Router) · React 19 · TypeScript
- GSAP + ScrollTrigger + Lenis (smooth scroll on GSAP ticker, native touch scroll, reduced-motion respected). Scroll tuned near-native, not floaty: `lerp: 0.14` with no fixed duration/easing tail, `wheelMultiplier: 1`, `syncTouch: false`, anchors settle in 0.75s (offset −100 for the sticky header), inertia stops on navigation, nested scrollers (drawer/menus) stay native — see `components/motion.tsx`
- Hand-written CSS design system (`app/globals.css`, `enhancements.css`, `responsive.css`, `alkora.css`)
- English only (language toggle removed per client direction)

## Routes
`/` Home · `/about` · `/products` (catalogue with category/application/search filters, shortlist) ·
`/products/[category]` (4 families) · `/products/grade/[slug]` (20 grades) · `/industries` (8) ·
`/applications` (8) · `/quality-manufacturing` · `/technical-resources` · `/enquiry-cart` ·
`/request-a-quote` · `/contact` · `/thank-you` · `/sitemap.xml` · `/robots.txt`

## Enquiry flow (demo submission)
Add grade → enquiry cart (quantity kg/tonnes, packaging drum/IBC/bag/custom, delivery location, requirements per item) → customer details → thank-you page with reference number (`ALK-YYYY-XXXXXX`). Quote and contact forms follow the same pattern. Submissions are **front-end demo only** — payload is stored in `sessionStorage` (`alkora-last-enquiry`); integration points are marked `INTEGRATION POINT` in `components/forms.tsx` and `components/enhancements.tsx` (email/CRM API to info@alkorachemicals.com once domain/email are connected). TDS/SDS are request-via-form with generated placeholder text files until controlled PDFs are supplied.

## Features kept from theme
Search with live suggestions (grades/industries/applications), shortlist with burst hearts, recently viewed, spec visualisers (viscosity/Gardner/drying), grade colour theming, liquid product-card hover, FLIP product transitions, skeleton shimmer, add-to-enquiry undo toast, animated counts, expert callback scheduling, ISO 9001/14001/45001 + REACH/RoHS badges with explanations, WhatsApp float (+91 89750 90043) and sticky mobile bar (Call / WhatsApp / Quote / Enquiry, safe-area aware).

## SEO & share images
Per-route metadata (title/description/keywords/canonical) targeting “Alkora Chemicals” + product/area keywords, Open Graph + Twitter cards with a **1200×630 share image for every page, category, grade, industry and application** (51 images in `public/images/share/`, regenerable via `python3 scripts/generate-share-images.py`), `sitemap.ts`, `robots.ts`, JSON-LD Organization (site-wide), Product (per grade, no prices) and FAQPage (home). `metadataBase` is `https://www.alkorachemicals.com` — update in `lib/data.ts` (`SITE.url`) when the real domain is connected.

## Assets
- `public/images/alkora/` — 55 freshly generated images: hero, categories (4), grades (20, one per grade), industries (8), applications (8), quality/manufacturing (4), about/values (5), contact/map, why/cta. No PDF crops, no repeats.
- `public/videos/alkora/` — ambient loops (plant tanks, lab pipette for section bands) plus 3 distinct generated hero-slider product videos (resin pour, epoxy floor-coating application, quality-lab testing), each trimmed to a 6s crossfaded seamless loop matching the 6s slide duration, H.264 Main profile 1280×720, faststart, no audio, muted inline autoplay with poster fallback, off under reduced-motion/data-saver.
- `public/images/share/` — 51 generated OG share images.

## ⚠️ Invented-content register (client must approve/replace before launch)
Generated at Daksh's direction where the Excel had no content:
- **20 grades + all spec values** (AK-240…AK-730, EP-450…EP-810, PE-120…PE-560, AH-60…AH-110) — names, NV%, viscosity, acid/amine values, Gardner, packaging, shelf life
- **Stats band** (25+ years, 20+ grades, 500+ clients, pan-India & global reach)
- **Certification badges** ISO 9001/14001/45001, REACH, RoHS (put per user request; confirm real certifications)
- **Address** (template placeholder: Plot 42, GIDC Industrial Estate, Bharuch, Gujarat 392001) and map image
- **Letter wordmark logo**, expanded copy beyond the Excel, FAQs, response-time promise (1–2 business days)
- Contact details are real from the Excel: +91 89750 90043 / +91 84217 22567, info@alkorachemicals.com. WhatsApp uses the first number.

## Develop / build / deploy
```bash
npm install
npm run dev     # local development
npm run build   # production build (all routes static)
npm start       # serve production build
```
Deploy to Vercel or any Node host; set the real domain in `lib/data.ts`, connect the enquiry email/CRM at the marked integration points, replace placeholder TDS/SDS files with controlled PDFs, and confirm the invented-content register with the client before launch.

- Button polish pass (18 Dec 2026): single-line nowrap labels, 44px+ touch targets, orange gradient primary with cart icon + compact Details secondary on product cards, shine/hover-lift/press micro-interactions, focus-visible rings, actions pinned to card bottom; phone cards stack the pair full-width.
- Request-a-Quote popup + Excel audit + QA pass (18 Dec 2026): every Request a Quote / Enquire CTA (header, hero, CTA bands, topic cards, category/grade pages with product pre-fill, footer, sticky mobile bar) opens an accessible modal form (`components/quote-modal.tsx` — focus trap/return, Escape/backdrop/X close, scroll lock, mobile bottom-sheet, inline validation, loading, success with reference + WhatsApp/email demo handoff, enquiry-cart summary included); `/request-a-quote` page kept for SEO. Excel content audit restored Home product one-liners, "View Product Details" CTA, "Our Commitment" label, cart "Selected Product / Required Grade" labels, exact Home/Quality/Products/Technical/Quote intro copy, and both contact phones together. QA: tsc + production build pass (40 static pages), all routes/assets smoke-tested 200, metadata/OG/canonical/JSON-LD present per route, internal links validated, no prices/GST/checkout/Resynova branding, form labels given accessible names.
- QA follow-up fixes: quote-popup cart snapshot preserved in success summary, submit timer cancelled on close/reopen, closed mobile drawer `inert`, favicon (`app/icon.png`), catalog skeleton debounce + `aria-pressed` pills, search `aria-activedescendant`, sitemap fragment URLs removed (34 URLs), enquiry cart `noindex`, skip-to-content link, `aria-current` nav, enquiry cart persisted in localStorage.

## Short quote popup, thank-you & 404 (18 Dec 2026)
- Quote popup is now SHORT: name, mobile, email, product/grade (pre-filled), quantity, optional message only — two-column, fits one screen desktop + mobile, no internal scrolling; cart shows as a one-line summary. Company/packaging/delivery fields remain on the full /request-a-quote page and enquiry cart.
- Thank-you page polished: reference, "what you sent us" summary from the last enquiry, WhatsApp/call/explore/home actions, noindex, graceful direct visit.
- Themed 404 at app/not-found.tsx: resin hero visual, big 404, grade search, popular grades, industries/applications links, quote popup button; unknown grade/category slugs 404 (dynamicParams=false), noindex metadata.

- Home hero slider (19 Dec 2026): 3 short-copy slides (6-word headlines, ~19-word paras; slide 1 keeps the Excel headline as H1, full Excel intro + Our Commitment in the band below), each with its own generated 6s product video/poster, crossfade + masked text reveals, progress indicators, prev/next, ~6s autoplay pausing on hover/focus/interaction/hidden/off-screen, swipe, keyboard arrows, reduced-motion static + manual.
- Mobile redesign (19 Dec 2026, desktop unchanged): home hero copy sits on a clean background with the slide video as a separate rounded 16/10 card below the CTAs and controls underneath; mobile auto-slide is 3s (desktop 6s), pausing on interaction/hidden/off-screen, swipe + reduced-motion manual retained, active video restarts with each slide. Home Our Products cards run one per row with image on top and text below; Industries/Applications cards are image-top/text-below with blurb + Explore cue (no overlay); Featured Grades is one product per row on mobile. WhyBand/CTA band media and copy stay separate stacked blocks on phones. Mobile hero gap fix: one .85rem rhythm for copy/CTAs/video/controls (stacked para margin removed), slides flex space-between so shorter headlines distribute slack evenly instead of leaving dead space above the video, plus a mobile-only info pill per slide for equal copy-block weight; controls clear the sticky mobile bar.

- Hero chips redesign (19 Dec 2026): each hero slide carries four linked topic chips (product families / applications / support topics) with orange dot, glass border and hover/focus states; desktop is one auto-width row, mobile an equal 2x2 grid (same width/height, 44px targets) so no chip stretches full-width as an orphan. Replaces the single mobile info pill.
