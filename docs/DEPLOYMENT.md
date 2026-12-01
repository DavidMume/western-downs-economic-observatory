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
.venv/bin/python scripts/export_frontend_data.py
.venv/bin/python scripts/generate_brief.py
.venv/bin/python -m pytest -q
python3 scripts/validate_data.py
```

Original downloads exceed 350 MB. Cached archives are reused. For an update, archive existing originals and source register before replacing a cached download; compare SHA-256 and rerun all transformations/validation. Do not silently overwrite a statistical vintage. requirements.txt declares compatible ranges; `requirements-lock.txt` records the exact environment used for this release.

## Publish

```sh
npx wrangler login
npx wrangler pages deploy dist --project-name western-downs-economic-observatory --branch main
```

The first release uses direct upload through the existing Cloudflare account. GitHub Actions runs typecheck, lint, tests, data validation and build automatically. Automatic production deployment is not claimed. To enable CI publishing, create an appropriately scoped Cloudflare API token yourself, store it in GitHub Actions secrets (`CLOUDFLARE_API_TOKEN`) and account ID (`CLOUDFLARE_ACCOUNT_ID`), then add a main-only protected deploy job using `cloudflare/wrangler-action`. Never commit a token or copy a local OAuth refresh token into CI. Alternatively establish a new Git-integrated Pages project through Cloudflare if desired; direct-upload projects have different integration constraints.

The portfolio already has Git integration. Its project card is changed only after the observatory deployment is verified. Deployment IDs and final checks are recorded in PROJECT_STATUS.md.
