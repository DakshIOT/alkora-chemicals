# Alkora Chemicals — Hostinger Premium Web App deployment

Prepared 2026-12-20, first deployed to a Hostinger temporary domain, then connected to the production domain
`https://alkorachemicals.com` on Premium order
`1009749730`, username `u844229985`. Build
`01a292e8-da3c-7d70-a59a-9f43a0a08744` completed and published the Next.js
standalone server. Existing `carsaleproject.com` and
`travelogacademy.com` websites were not modified.

## Exact Hostinger settings

| Setting | Value |
| --- | --- |
| Type | `nodejs` |
| App type / framework preset | `next` (Next.js) |
| Node version | `22` |
| Runtime | Node.js (not Bun) |
| Package manager | npm |
| Root directory | `./` (project root containing `package.json`) |
| Build script | `build` |
| Build command | `npm run build` |
| Output directory | `.next` |
| Entry file | **None / leave blank** — Hostinger starts Next.js standalone server itself |
| Start command (manual check only) | `npm start` (`node .next/standalone/server.js`) |

Equivalent CLI shape once the temporary domain is known:

```bash
hostinger up ~/workspace/alkora-react \
  --domain alkorachemicals.com \
  --type nodejs \
  --app-type next \
  --node-version 22 \
  --build-script build \
  --output-directory .next \
  --message "Deploy Alkora Chemicals React site" \
  --yes --format json
```

Do not pass an entry file for the `next` app type.

## Required environment variable

Set this in Hostinger **before building**, using the exact production domain:

```dotenv
NEXT_PUBLIC_SITE_URL=https://alkorachemicals.com
```

No trailing slash. Leave `NEXT_PUBLIC_BASE_PATH` and
`NEXT_PUBLIC_ASSET_BASE` unset/empty for the root production domain.
`NEXT_PUBLIC_ASSET_ORIGIN` may also be left unset; it defaults to
`NEXT_PUBLIC_SITE_URL`.

Canonical URLs, Open Graph/Twitter images, Organization/LocalBusiness
schema, `/robots.txt`, `/sitemap.xml`, and `/llms.txt` are generated from
`NEXT_PUBLIC_SITE_URL`. If the production domain changes, update the variable and
rebuild/redeploy.

## Build modes

Default/Hostinger Node app:

```bash
npm ci
npm run build
npm start
```

`next.config.mjs` defaults to `output: 'standalone'`, so Hostinger receives
the `.next/standalone` server it expects. Security headers, asset caching,
and policy/home redirects are configured in Next for this mode.

Static fallback only:

```bash
NEXT_OUTPUT_MODE=export npm run build
```

That writes `out/`, including `out/.htaccess` copied from
`public/.htaccess`, for manual Apache/LiteSpeed `public_html` hosting. Do
not use `out` as the output directory for Hostinger's managed Next preset.

## Included SEO/discovery routes

- `/robots.txt` — allows the site, disallows enquiry cart/thank-you, points
  to the generated sitemap.
- `/sitemap.xml` — 38 indexable URLs: 14 base/policy pages, 4 categories,
  and 20 product grades.
- `/llms.txt` — business, product, page, policy, and contact summary.
- `/sitemap/` — human-readable sitemap page.
- Terms, Privacy, Refund, and Disclaimer routes are included.
- Enquiry cart and thank-you are `noindex`; thank-you is also excluded from
  the XML sitemap.

## Post-deploy checks

1. Home, About, Products, one category, one grade, Contact, policies.
2. Header/footer client logo and Mahim map.
3. Hero slider, mobile menu, search, quote popup, enquiry cart.
4. `/robots.txt`, `/sitemap.xml`, `/llms.txt`, favicon.
5. Confirm every canonical/OG/sitemap URL uses `alkorachemicals.com`, not
   the temporary domain or the GitHub preview.
6. The real domain is connected; keep `NEXT_PUBLIC_SITE_URL` set to
   `https://alkorachemicals.com` and rebuild/redeploy after any change.

## Form email notifications (added 2026-12-22)

All website forms (Contact, Request a Quote page + popup, Enquiry Cart,
Expert Callback, TDS/SDS document request) POST to `/api/enquiry/`,
which emails a templated HTML + text notification to
`info@alkorachemicals.com` via Google Workspace SMTP, with the customer
as Reply-To and subject `[Alkora Website] <Form> <ALK-reference> — <company/name>`.
Honeypot + per-IP rate limit (5 / 10 min) + server validation included.
WhatsApp handoff remains as a secondary option on success screens.

Server-only environment variables (Hostinger → website → Environment
variables; never commit real values):

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=info@alkorachemicals.com
SMTP_PASS=<16-character Google App Password>
ENQUIRY_TO_EMAIL=info@alkorachemicals.com
```

`GOOGLE_SMTP_HOST/PORT/USER/PASS` aliases are accepted; `SMTP_FROM`
defaults to `SMTP_USER`. Port 465 (SSL) also works.

Google setup: the mailbox needs 2-Step Verification enabled, then create
an App Password (Google Account → Security → App passwords) and use that
16-character password as `SMTP_PASS` — the normal mailbox password will
be rejected by SMTP. Alternatively an admin can configure the Google
Workspace SMTP relay service (Admin console → Apps → Google Workspace →
Gmail → Routing → SMTP relay) and point `SMTP_HOST=smtp-relay.gmail.com`.

Until `SMTP_USER`/`SMTP_PASS` are set, the site works normally: form
submissions are accepted with status `queued` and logged server-side,
but no email is sent. Check `GET /api/enquiry/` — `emailConfigured`
shows whether credentials are present (booleans only, no secrets).

## Admin hardening (2026-12-24)
- Activity log: server pagination (10/20/50, prev/next, total, search), entries older than 60 days auto-deleted (boot + hourly-throttled on-write cleanup; login attempts 30 days, expired sessions purged).
- Database: indexes on products/audit/sessions/login/categories; Settings → Check database health (counts, orphans, duplicate codes, rollback + temp-table restore tests), Back up database now, Export catalogue CSV (admin only).
- Nightly backup: app creates one DB JSON backup per day in persistent `domains/alkorachemicals.com/backups/` (visible in hPanel File Manager), rotation keep 14, password hashes redacted. No cron needed.
- Security: CSRF origin check on admin POST/upload, password policy 10+ letters+numbers, HSTS, admin X-Frame DENY + no-store + noindex, robots disallow /admin/ + /api/admin/.
