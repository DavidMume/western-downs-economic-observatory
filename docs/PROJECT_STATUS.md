# Project status — 2 December 2026 (Claude, after Phase 3)

**Version 0.4: continuous scroll-driven documentary published** (see STORYTELLING.md). Independent recalculation 470/470; Vitest 14, pytest 12, Playwright 19 (local and Cloudflare preview); Lighthouse production: mobile 95/100/100/100, desktop 100/100/100/100.

- Live site: https://western-downs-economic-observatory.pages.dev
- Portfolio page: https://juandamunoz.com/western-downs
- Public URL: **https://western-downs-economic-observatory.pages.dev** (owner decision, 2 December 2026: keep pages.dev; custom domain not used).

## Verified on 2 December 2026

| Check | Result |
|---|---|
| `npm install` / `npm audit --omit=dev` | OK / 0 vulnerabilities |
| `npm run typecheck`, `npm run lint` | Pass |
| `npm test` (Vitest) | 9/9, including EN/ES figure parity |
| `.venv/bin/python -m pytest -q` | 11/11 |
| `npm run validate:data` | Pass |
| `npm run audit:recalculate` | 470/470 match |
| Dot reproducibility after adding the land-use attribute | Positions and weights identical |
| `npm run build` | Pass. The maps chunk 1.08 MB is lazy-loaded |
| Playwright, local + preview + production | 19/19 each (production run on commit d67151a) |
| Lighthouse production, mobile / desktop | 95/100/100/100 and 100/100/100/100 (Phase 1: 81/91/100/91 and 95/91/100/91) |

## Pending (priority)

1. **HIGH** — Data: ABS business counts, DEWR SALM, RTA rents.
2. **MEDIUM** — QGSO projections, age-sex ERP (SEIFA done in Phase 3); Codex reciprocal review of Phase 1 and Phase 2 commits.
3. **MEDIUM** — Automatic deployment (wrangler-action or Git-connected project).
4. **LOW** — Further split of the MapLibre bundle; dasymetric dots (G-NAF); verified project coordinates.
