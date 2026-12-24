# Alkora Chemicals — Production Source (Next.js + Admin Panel)

**Production:** https://alkorachemicals.com/ on Hostinger (Node 22, Next.js standalone).
This `alkora-react/` folder is the current production source, including the
`/admin` panel, MySQL catalogue (Drizzle + mysql2), persistent uploads,
form-email notifications and visitor counter. Admin/database/email only work
on the Hostinger deployment — GitHub Pages cannot run them.

**GitHub Pages:** the repository root (`index.html` + `assets/`) is the static
approved-design duplicate and `preview-react/` is a static preview; both are
kept for reference and are NOT the production site. Production changes are
deployed to Hostinger, then source is synced here.

**Assets note:** binary media (product/hero images, videos, logo) already live
in the repository root `assets/` folder and in the Hostinger backup zip, so
they are not duplicated under `alkora-react/public/assets/` in git. Text assets
(CSS/JS/JSON/.htaccess) are included. To run standalone, copy root `assets/`
into `alkora-react/public/assets/` (or restore from the backup zip).

**Secrets:** no `.env`, passwords, DB or SMTP credentials are in git. Copy
`.env.example` and set real values only in Hostinger environment variables.

---
# Alkora Chemicals — React (Next.js) exact-design port

Long-term go-live version of the approved Alkora design. The approved
single-file build remains backed up at
`~/workspace/proactivity/alkora-approved-build-backup-2026-12-20.zip`
and is the design source of truth until Daksh approves this version.

## Stack
- Next.js 15 App Router, React 19, TypeScript; standalone Node server by
  default, static export (`out/`) only with `NEXT_OUTPUT_MODE=export`
- GSAP + ScrollTrigger + Lenis (same versions as approved build)
- Approved CSS extracted verbatim to `app/globals.css`
- Approved catalogue/content data in `lib/data.ts`
- Approved page templates ported in `lib/templates.ts`, rendered by
  separate route files under `app/` (one file per page; category and
  grade routes generate 4 + 20 static pages)
- Interactions (hero slider, enquiry cart, short no-scroll quote popup,
  search, shortlist, callback, TDS/SDS request, toasts, motion) in
  `components/runtime-impl.ts`, mounted by `components/Runtime.tsx`
- Exact approved assets in `public/assets/`, including client logo and Mahim interactive-map assets

## Routes
`/`, `/about/`, `/products/`, `/products/[category]/` (alkyd, epoxy,
polyester, amine), `/products/grade/[slug]/` (20 grades),
`/industries/`, `/applications/`, `/quality-manufacturing/`,
`/technical-resources/`, `/contact/`, `/enquiry-cart/`,
`/request-a-quote/`, `/thank-you/`, `/terms-and-conditions/`,
`/privacy-policy/`, `/refund-policy/`, `/disclaimer/`, `/sitemap/`,
404, `/sitemap.xml` (38 URLs), `/robots.txt`, `/llms.txt`.
Per-route title/description/Open Graph/Twitter share image, Organization
and Product JSON-LD, FAQ content. No prices anywhere.

## Run / build
```bash
npm ci
npm run dev           # local development
npm run build         # Hostinger/Node standalone build in .next/
npm start             # run the production Next server
npm run build:static  # optional static fallback export to out/
```
Set `NEXT_PUBLIC_SITE_URL` to the exact deployment origin before building so
canonical/OG/sitemap URLs are correct (default
`https://alkorachemicals.com`). See `.env.example` and
`HOSTINGER_DEPLOYMENT.md` for the temporary-domain Hostinger settings.

## Launch notes
- Forms are demo WhatsApp/email handoff until the client domain/email
  backend is connected (same integration point as approved build).
- Real address: Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai
  400016; support email info@alkorachemicals.com; client logo in use.
- Invented content (20 grade specs, stats, ISO/REACH/RoHS badges, FAQs)
  still needs client approval/replacement before launch.
- Hosted/GitHub live links were NOT changed by this port.

## React preview deployment (2026-12-19)
Preview built with `NEXT_PUBLIC_BASE_PATH=/alkora-chemicals/preview-react NEXT_PUBLIC_ASSET_BASE=/alkora-chemicals NEXT_PUBLIC_SITE_URL=https://dakshiot.github.io/alkora-chemicals/preview-react NEXT_PUBLIC_ASSET_ORIGIN=https://dakshiot.github.io/alkora-chemicals npm run build`, exported files (excluding duplicated `assets/`, which reuse the approved root assets) pushed under `preview-react/` in DakshIOT/alkora-chemicals. Live preview: https://dakshiot.github.io/alkora-chemicals/preview-react/ — approved root build unchanged.

## Preview fix 2026-12-19
Fixed undefined runtime globals (goApplication/goIndustry/toggleFaq/copyRef/hsCleanup) that killed menu/hero, hash-link chrome re-render, dynamic relative assets, and mobile hero stack collapse. Preview: https://dakshiot.github.io/alkora-chemicals/preview-react/

## Launch readiness sync 2026-12-20
Footer sitemap/products/policies/contact, Terms/Privacy/Refund/Disclaimer/Sitemap routes, Mahim interactive map with fallback, local SEO/schema, llms.txt/robots/sitemap aligned to deployment base.
