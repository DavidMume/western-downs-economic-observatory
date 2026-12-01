# Project status — 1 December 2026 (updated by Claude after the independent audit)

**Version 0.2: published and audited.** The live site is https://western-downs-economic-observatory.pages.dev (deployed from commit `343c103`). The portfolio entry is at https://juandamunoz.com/western-downs.

## Done and verified (commands run by Claude on 1 Dec 2026)

| Check | Command | Result |
|---|---|---|
| Clean install | `npm ci`, `npm install` | OK; 0 vulnerabilities |
| Types / lint | `npm run typecheck`, `npm run lint` | Pass |
| Frontend unit tests | `npm test` | 6/6 pass |
| Python tests | `.venv/bin/python -m pytest -q` | 11/11 pass |
| Data contract | `npm run validate:data` | Pass |
| Independent recalculation | `npm run audit:recalculate` | 460/460 match |
| Dot-map reproducibility | `build_dots.py` rerun in a clean directory | Identical SHA-256 |
| Build | `npm run build` | Pass. Warning: maps chunk 1.08 MB (lazy-loaded) |
| Browser, local | `npx playwright test` | 8/8 pass |
| Browser, production | `BASE_URL=https://western-downs-economic-observatory.pages.dev npx playwright test` | 8/8 pass |
| Portfolio | `npm run lint`, `npm run build`, local browser check, Cloudflare build | Pass; `/western-downs` returns 200 |

## Implemented

- Bilingual (en-AU default, ES) scrollytelling with a MapLibre territory camera.
- Mesh Block population dots; Census series 2011–2021; ERP 2001–2025 with 2024–25 components.
- Age pyramid; 4-SA2 social map.
- 19-industry resident/workplace comparison, with LQ, HHI and shift-share.
- Six row-verified projects; strategy matrix; three opportunities.
- Observatory with ERP and an unavailable-period guard; CSV downloads.
- Printable Independent Economic Intelligence Brief (HTML and PDF).
- Full audit documentation.

## Pending (priority order)

1. **HIGH** — ABS Counts of Australian Businesses (entries/exits, business density with an ERP denominator).
2. **HIGH** — DEWR Small Area Labour Markets (current LGA unemployment), RTA median rents and bonds.
3. **MEDIUM** — SEIFA 2021 at SA1/SA2; QGSO population projections; age-sex ERP; multi-year migration components.
4. **MEDIUM** — Codex reciprocal review of Claude's changes (FINAL_AUDIT.md is provisional).
5. **MEDIUM** — Automatic deployment (wrangler-action with a token you create, or a Git-connected Pages project).
6. **LOW** — Verified project coordinates/jobs, full Council document matrix, ABARES/AEMO sector context, optional local NLP (never a runtime dependency).
7. **LOW** — Reduce maps bundle; consider a non-OSM tile provider if traffic grows.

Not implemented and not claimed: GRP (only a Council-cited third-party figure, labelled as such), Moran's I, econometric models, housing-stress estimates.
