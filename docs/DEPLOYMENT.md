# Deployment

Target: Cloudflare Pages, `western-downs-economic-observatory`; branch `main`, build `npm run build`, output `dist`. This repository is separate from the portfolio. Do not publish raw data, .venv or .agent-coordination.

## Local

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run validate:data
npm run build
npm run dev
```

## Reproduce the statistical pipeline

Python 3.9+ (3.11+ recommended with modern OpenSSL); Node 22+.

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python scripts/download_data.py
.venv/bin/python scripts/download_extra.py
.venv/bin/python scripts/process_data.py
.venv/bin/python scripts/calculate_indicators.py
.venv/bin/python scripts/process_geography.py
.venv/bin/python scripts/build_dots.py
.venv/bin/python scripts/analyse_documents.py
.venv/bin/python scripts/process_development.py   # Phase 5: ABS business counts, SALM, RTA rents, QGSO projections, opportunity matrix
.venv/bin/python scripts/export_frontend_data.py
.venv/bin/python scripts/generate_brief.py
.venv/bin/python -m pytest -q
python3 scripts/validate_data.py
```

Original downloads exceed 350 MB. Cached archives are reused. For an update, archive existing originals and source register before replacing a cached download; compare SHA-256 and rerun all transformations/validation. Do not silently overwrite a statistical vintage. requirements.txt declares compatible ranges; `requirements-lock.txt` records the exact environment used for this release.

## Publish

```sh
npx wrangler login
npm run build
npx wrangler pages deploy dist --project-name western-downs-economic-observatory --branch main --commit-hash "$(git rev-parse HEAD)"
BASE_URL=https://western-downs-economic-observatory.pages.dev npx playwright test   # verify production
```

The first release uses direct upload through the existing Cloudflare account. GitHub Actions runs typecheck, lint, tests, data validation and build automatically. Automatic production deployment is not claimed. To enable CI publishing, create an appropriately scoped Cloudflare API token yourself, store it in GitHub Actions secrets (`CLOUDFLARE_API_TOKEN`) and account ID (`CLOUDFLARE_ACCOUNT_ID`), then add a main-only protected deploy job using `cloudflare/wrangler-action`. Never commit a token or copy a local OAuth refresh token into CI. Alternatively establish a new Git-integrated Pages project through Cloudflare if desired; direct-upload projects have different integration constraints.

The portfolio already has Git integration. Its project card is changed only after the observatory deployment is verified. Deployment IDs and final checks are recorded in PROJECT_STATUS.md.

## Production record (1 December 2026, Claude)

- `npx wrangler whoami`: OAuth session from the earlier Codex session still valid.
- Pages project `western-downs-economic-observatory` (created by Codex, direct upload, no Git integration) was reused. It had no deployments; the URL returned HTTP 522.
- Deployed `dist` built from commit `343c103` → https://western-downs-economic-observatory.pages.dev (deployment preview `https://1fb3539a.western-downs-economic-observatory.pages.dev`).
- Verified: `/` 200 text/html; `/data/observatory.json` 200 (Census 33,843, ERP 35,452, participation 59.6); `/data/population-dots.geojson` 200; `/brief` 200; PDF 200 application/pdf; CSP and nosniff headers present. **All 8 Playwright tests passed against production** (console, maps, anchors, EN/ES, observatory, overflow at 375/768/1440, brief/PDF).
- Later commits that only change docs do not alter `dist`. Redeploy after any change to `src/`, `public/` or `index.html`.
- Automatic Git deployment is **not configured**: a direct-upload project cannot be switched to Git integration. Options: add the wrangler-action job described above (requires you to create a scoped API token), or create a new Git-connected Pages project in the dashboard.
- Portfolio: card and `/western-downs` route committed as `f333698` in `DavidMume/juan-david-portfolio`. Its Git-integrated Cloudflare build succeeded, and https://juandamunoz.com/western-downs returns 200.

## Phase 2 production record (2 December 2026, Claude)

- Production `main` deployed from the redesign; verified with `BASE_URL=https://western-downs-economic-observatory.pages.dev npx playwright test` (16/16) and Lighthouse (mobile 93/97/100/100, desktop 100/97/100/100).
- A preview branch `redesign` (https://redesign.western-downs-economic-observatory.pages.dev) was used for pre-release checks. Cloudflare marks preview URLs `noindex`.

## Custom domain `western-downs.juandamunoz.com` (not used — owner decision, 2 December 2026)

The owner chose to keep https://western-downs-economic-observatory.pages.dev as the public URL. The steps below remain for reference if that changes.

Why it is not done:

- Wrangler's OAuth token has `pages (write)` and `zone (read)`, but no DNS write scope.
- Wrangler has no command for Pages custom domains.
- The Cloudflare dashboard was signed out in the built-in browser, and Claude in Chrome was not connected.
- No DNS record was created or changed.

To finish (about 2 minutes, in the Cloudflare dashboard):

1. Workers & Pages → `western-downs-economic-observatory` → Custom domains → **Set up a custom domain** → `western-downs.juandamunoz.com` → Continue → Activate. Because `juandamunoz.com` is a zone in the same account, Cloudflare creates the proxied `CNAME western-downs → western-downs-economic-observatory.pages.dev` itself. No other record is touched.
2. Wait until the status reads **Active** (SSL certificate issued, usually a few minutes).
3. Switch the canonical URLs and redeploy:

```sh
sed -i '' 's#https://western-downs-economic-observatory.pages.dev#https://western-downs.juandamunoz.com#g' index.html public/robots.txt public/sitemap.xml src/config/region.ts scripts/generate_brief.py e2e/site.spec.ts
.venv/bin/python scripts/generate_brief.py && npm run build
npx wrangler pages deploy dist --project-name western-downs-economic-observatory --branch main
BASE_URL=https://western-downs.juandamunoz.com npx playwright test
```

4. Optional redirect from pages.dev: add a Bulk Redirect (or a Pages Function matching only the exact host `western-downs-economic-observatory.pages.dev`) to the custom domain. Preview hosts (`*.western-downs-economic-observatory.pages.dev`) must stay unredirected so pre-release checks keep working.
5. In the portfolio, change `liveUrl` in `src/data/projects.js` to the custom domain.
