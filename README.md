# Alkora Chemicals

**Production website:** https://alkorachemicals.com/ (Hostinger, Next.js + admin panel + MySQL)

## Repository layout
- `alkora-react/` — **current production source**: Next.js 15 / React 19 site,
  `/admin` panel, MySQL catalogue, uploads, form email, visitor counter.
  Runs on Hostinger only; see `alkora-react/README.md`.
- `index.html` + `assets/` — static approved-design duplicate served by
  GitHub Pages: https://dakshiot.github.io/alkora-chemicals/
- `preview-react/` — static React preview duplicate:
  https://dakshiot.github.io/alkora-chemicals/preview-react/

GitHub Pages copies are static references and lag production; the admin
panel and database only work on the Hostinger production deployment.
No secrets are stored in this repository.
