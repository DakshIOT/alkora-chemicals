<div align="center">

<img src="../assets/alkora-logo.png" alt="Alkora Chemicals logo" width="110" />

# Alkora Chemicals — Production App

### Advanced Resin Solutions for Industrial Applications

A production B2B website + self-service admin panel for **Alkora Chemicals** — alkyd, epoxy and polyester resins and amine hardeners for paints, coatings, construction, automotive, marine and composite industries. Quotation-based enquiries, no online prices.

[![Production](https://img.shields.io/badge/production-alkorachemicals.com-1b4332?style=for-the-badge)](https://alkorachemicals.com/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MySQL](https://img.shields.io/badge/MySQL-Hostinger-4479a1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Node](https://img.shields.io/badge/Node-22-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)

</div>

---

## 🔗 Live links

| What | Link | Notes |
|---|---|---|
| 🌐 **Production website** | [alkorachemicals.com](https://alkorachemicals.com/) | The real client site — send this link |
| 🔐 **Admin panel** | [alkorachemicals.com/admin](https://alkorachemicals.com/admin/) | Login required; manage products & homepage |
| 📦 **This repository** | [github.com/DakshIOT/alkora-chemicals](https://github.com/DakshIOT/alkora-chemicals) | Source + static duplicates |
| 🪞 GitHub Pages (static copy) | [dakshiot.github.io/alkora-chemicals](https://dakshiot.github.io/alkora-chemicals/) | Approved-design duplicate, no admin/DB |
| 🧪 React preview (static) | [dakshiot.github.io/alkora-chemicals/preview-react](https://dakshiot.github.io/alkora-chemicals/preview-react/) | Internal preview duplicate |

> **Production is the source of truth.** The admin panel, MySQL catalogue, uploads, email notifications and visitor counter only run on Hostinger. GitHub Pages copies are static duplicates and will lag behind admin edits.

**Business:** Shop 2B, Ground Floor, 94 Dinath Building, Cadell Road, Mahim, Mumbai 400016, Maharashtra, India · info@alkorachemicals.com

---

## ✨ Features

### Website
- 🎬 3-slide hero with short product videos, equal 2×2 mobile chips, near-native smooth scroll (Lenis + GSAP)
- 🧪 **20 resin grades / 4 families** — Alkyd · Epoxy · Polyester · Amine Hardeners, each with gallery, spec table + visualisers, applications, packaging, TDS/SDS request
- 🔍 Live search with thumbnails, category/application filters, sort, shortlist, recently viewed
- 📩 Enquiry cart + short one-screen quote popup (Company Name + Designation), expert callback, contact form — **every form emails a branded notification** to the business inbox
- 📱 Fully responsive: mobile hero video card, 1-per-row featured grades, sticky Call / WhatsApp / Quote bar
- 🗺️ Interactive Mahim map, policy pages (Terms · Privacy · Refund · Disclaimer · Pricing · Shipping), footer sitemap
- 📈 SEO: per-page metadata, share images, Organization/LocalBusiness/Product schema, dynamic `sitemap.xml` (40 URLs), `robots.txt`, `llms.txt`, Google Tag Manager
- 👁️ Real unique-visitor counter in the footer (bot-filtered, no fake seeding)

### Admin panel (`/admin`)
- 🎨 Alkora design system — same logo, colours and buttons as the website, plain-language labels, mobile responsive
- 📦 Products: add / edit / duplicate / draft / publish / archive / delete, specs repeater, packaging, applications, gallery upload + reorder, TDS/SDS PDF upload, SEO fields with Google preview, **live frontend card preview**, publish checklist
- 🏠 Homepage manager: choose **4 / 8 / 12** featured grades, drag order, exact homepage preview
- 🗂️ Categories CRUD · 👥 Users (admin/editor) · ⚙️ Settings · 📜 Activity log (paginated, auto-delete after 60 days)
- 🤖 **Intelligent auto-fill:** minimum-fields products get suggested description/specs/applications/packaging from resin-family templates — flagged in admin, disclaimer on frontend
- 🛡️ Layout protection: design is fixed, data adapts — missing fields collapse cleanly, counts computed, category-photo fallback, truncation, empty states
- 💾 Nightly database backup + manual backup, CSV catalogue export, database health check

---

## 🧱 Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, standalone) · React 19 · TypeScript |
| Database | Hostinger MySQL via Drizzle ORM + mysql2 |
| Auth | Scrypt password hashing, server sessions, httpOnly cookies, CSRF + rate limiting |
| Uploads | Persistent folder outside deploy tree, sharp image resize/WebP, PDF validation |
| Email | Nodemailer + Google Workspace SMTP (App Password) |
| Motion | GSAP + ScrollTrigger + Lenis |
| Validation | Zod (shared client/server limits) |
| Hosting | Hostinger Premium Web App, Node 22 |

## 🏗️ Architecture

```mermaid
flowchart TD
    V[🌐 Visitors] -->|HTTPS| N[Next.js 15 standalone<br/>alkorachemicals.com]
    C[👤 Client / Admin] -->|/admin login| N
    N -->|Drizzle ORM| DB[(🗄️ Hostinger MySQL<br/>products · categories · users<br/>sessions · activity · settings)]
    N --> UP[📁 Persistent uploads<br/>images + TDS/SDS PDFs<br/>outside deploy tree]
    N --> BK[💾 Backups folder<br/>nightly DB backup · site zip]
    N -->|form submissions| EM[📧 Google Workspace SMTP<br/>info@alkorachemicals.com]
    N --> VC[👁️ Visitor counter<br/>persistent JSON]
    N -.->|snapshot fallback if DB down| SN[🧊 Static catalogue snapshot]
    GH[📦 GitHub repo] -.->|static duplicates only| GP[GitHub Pages]
```

Publishing in admin revalidates the catalogue cache, so homepage, products, grade pages, sitemap and llms update in seconds — no redeploy. `CATALOG_SOURCE=static` is an instant rollback flag.

---

## 🔐 Admin panel guide

1. Sign in at [`/admin`](https://alkorachemicals.com/admin/) (first login forces a password change).
2. **Products → Add Product:** code, name and category are enough — auto-fill completes the rest; review “Check data” flagged values before relying on them.
3. Add photos (drag-drop, set main image) and TDS/SDS PDFs in the editor; watch the live card preview.
4. **Publish** — the grade appears on the website, search, sitemap and quote dropdown immediately.
5. **Homepage:** pick 4/8/12 featured grades, drag to order, preview matches the real homepage.
6. **Settings:** database health check, manual backup, CSV export. **Activity:** who changed what (kept 60 days).

> Create the client's own editor user in **Users** — never share the owner's login.

---

## 🚀 Local setup

```bash
git clone https://github.com/DakshIOT/alkora-chemicals.git
cd alkora-chemicals/alkora-react  # this folder is the production app
npm ci
cp .env.example .env.local   # fill values, never commit secrets
npm run dev                  # http://localhost:3000
```

> Binary media lives in the repo-root `assets/` folder and the Hostinger backup zip. To run fully standalone, copy root `assets/` into `alkora-react/public/assets/`. Without database env vars the site serves the static catalogue snapshot; admin needs MySQL.

```bash
npm run build          # production standalone build (.next/)
npm start              # run production server
npm run build:static   # optional static export fallback (out/)
npx tsc --noEmit       # type check
```

## 🔑 Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | ✅ | Canonical origin, e.g. `https://alkorachemicals.com` (no trailing slash) |
| `DATABASE_URL` / `DB_HOST` `DB_PORT` `DB_NAME` `DB_USER` `DB_PASSWORD` | Admin | Hostinger MySQL connection (server-only) |
| `CATALOG_SOURCE` | — | `db` (default) or `static` for instant rollback |
| `UPLOADS_DIR` | — | Override persistent uploads path |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` | Email | Google Workspace SMTP; `SMTP_PASS` is an App Password |
| `ENQUIRY_TO_EMAIL` | Email | Where form notifications go |
| `VISITOR_COUNT_FILE` | — | Override visitor-counter file path |
| `ADMIN_TEMP_PASSWORD` | First seed | Initial admin password, forced change on login |
| `NEXT_PUBLIC_BASE_PATH` / `NEXT_PUBLIC_ASSET_BASE` | Preview | Only for GitHub Pages preview builds |

⚠️ **Never commit real secrets.** Production values live only in Hostinger environment variables.

---

## ☁️ Hostinger deployment

- Web App type: **Node.js / Next.js**, Node **22**, package manager npm
- Build: `npm run build` · Output: `.next` (standalone) · Root: archive root
- Deploy with env preservation so SMTP/DB variables are never clobbered
- `www` permanently redirects to apex; SSL on; Google MX/DKIM/SPF/DMARC records untouched
- Other sites on the account (`carsaleproject.com`, `travelogacademy.com`) must not be touched
- Full record: [`HOSTINGER_DEPLOYMENT.md`](HOSTINGER_DEPLOYMENT.md)

<details>
<summary><b>🗄️ Database, uploads & backups</b></summary>

- **MySQL** holds product/category/user/session/activity/settings data — never image BLOBs.
- **Uploads** (images, TDS/SDS PDFs) live in a persistent domain folder outside the deploy tree, so redeploys never wipe them. Images are re-encoded to max 1600×1200 WebP with metadata stripped; PDFs are magic-byte and size validated.
- **Backups:** nightly DB JSON backup (keep 14, password hashes redacted) + manual backup in admin Settings + site source zip in `domains/alkorachemicals.com/backups/` (File Manager) + Hostinger weekly backup.
- **Rollback:** `CATALOG_SOURCE=static` serves the seeded snapshot instantly if the database is unreachable.

</details>

<details>
<summary><b>📂 Project structure</b></summary>

```text
alkora-chemicals/
├── index.html              # approved static design (GitHub Pages root)
├── assets/                 # approved images, videos, logo, share images
├── preview-react/          # static React preview duplicate
└── alkora-react/           # ⭐ production Next.js source
    ├── app/                # routes: pages, /admin, /api, sitemap, robots, llms
    ├── components/         # chrome, page shell, runtime interactions
    ├── lib/                # catalog, auth, autofill, db, email, storage, templates
    ├── public/assets/      # production media (see note above)
    ├── scripts/            # build helpers
    └── HOSTINGER_DEPLOYMENT.md
```

</details>

<details>
<summary><b>🧪 QA & testing performed</b></summary>

- Live admin cycle: add minimum-fields product → auto-fill → search/filter/sort → delete → re-add → delete; catalogue restored clean
- Stress: bulk products, featured 12, long text caps, HTML/script injection escaped, duplicate-code rejection, invalid/oversize uploads rejected, draft/archived 404, rapid publish/delete, concurrent page loads
- Security: unauthenticated 401, CSRF 403, login rate limit, password policy, security headers, admin `noindex`
- Preservation checks after every deploy: visitor count, GTM, sitemap URL count, email health, Shop 2B address
- Browser visual QA: homepage, products, grade, contact, admin login

</details>

<details>
<summary><b>🛡️ Security notes</b></summary>

- Scrypt-hashed passwords, server-side sessions, httpOnly/Secure/SameSite cookies
- CSRF origin checks on admin writes, per-email + per-IP login rate limiting
- Role checks: delete/backup/export/health/user management are admin-only
- Upload allowlists, traversal protection, `nosniff`, immutable caching
- Parameterised queries, slug/URL/colour allowlists, output escaping
- Activity audit log with 60-day retention; secrets only in Hostinger env vars

</details>

---

## ⚠️ Content disclaimer

Product grades, specification values, statistics, certification badges (ISO/REACH/RoHS), FAQs and auto-filled “suggested” data are **placeholders pending client verification**. Confirm current values against the latest TDS/SDS before purchase or formulation decisions. Real confirmed items: business name, logo, Mahim address, domain, support email and phone numbers.

## 🗺️ Roadmap / known gaps

- [ ] Client editor user + stronger owner password; 2FA
- [ ] Real grades/specs/TDS/SDS/certifications from client
- [ ] Enquiries inbox in admin + customer confirmation email
- [ ] Google Search Console + sitemap submission; noindex static duplicates
- [ ] Restore-from-backup UI, image alt-text editor, industries/applications CRUD
- [ ] Dependency vulnerability pass

## 📄 License

Private client project — all rights reserved. Source is shared for the client's and developer's use; not licensed for redistribution.

<div align="center">

**Alkora Chemicals** · Mahim, Mumbai · [alkorachemicals.com](https://alkorachemicals.com/)

</div>
