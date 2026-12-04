# Project status — 4 December 2026 (Claude, final reciprocal review)

## Final reciprocal review — 4 December 2026
- Codex forensic checkpoint (5c97b3c, a7b0648, f348a97) reviewed; its corrections were confirmed (docs/CLAUDE_FINAL_RECIPROCAL_REVIEW.md).
- Corrected: the approvals target is read alongside dwelling units (43 → 61) and new work versus alterations; the youth-baseline note was factually wrong; the evidence for opportunity B no longer relies on one preliminary migration year (EN/ES and brief); the brief now gives the QGSO medium projection (~0.3% a year).
- Verification scope and results: docs/FINAL_VERIFICATION_SUMMARY.md. Publication-wide semantic coverage remains partial.

## Council strategy integration — 3 December 2026
- Data: `scripts/download_strategy.py`, `scripts/process_strategy.py` → `data/processed/strategy-tracker.json` → `public/data/observatory.json` (`council`); register `docs/STRATEGIC_TARGET_REGISTER.csv`.
- Story: new steps lqCouncil (ch. 7), visitor + visitorTargets (ch. 10), constraints (ch. 11), pillars, skills, growthPaths, approvals, scorecard (ch. 12); target register, scenario tool, programme matrix, partner ecosystem (HTML).
- Brief: §10 Tracking 2028, §11 Visitor economy, §12 Programmes and evaluation, LQ reconciliation in §4; PDF regenerated (9 pages).
- Docs: COUNCIL_STRATEGIC_ALIGNMENT, BASELINE_RECONCILIATION, VISITOR_ECONOMY_METHODOLOGY, EVENT_IMPACT_MODEL; claims C101–C113; inference R30–R38.
- Pending: TRA LGA profile values; REIQ/ADII/Wellbeing open releases; approvals before 2018–19 (10-year average); Census 2026 (2027) to update three targets; real screen-reader and Safari checks; Codex reciprocal review.

# Earlier status — 2 December 2026 (Claude, after Phase 6)

**Version 0.7: one continuous story** (see NARRATIVE_CONTINUITY.md).
- **Chapter order:** social geography moved next to the other maps (now chapter 03, on the same camera); the outlook is part of the population chart; the opportunity matrix grows out of the shift-share residual; the framework follows the opportunities and links back to the story.
- **Loading:** the opening is pre-rendered and hydrated in place (production Lighthouse: mobile 97–99/100/100/100, LCP 1.5–2.3 s, previously 2.8 s; desktop 100×4).
- **Verification:** all suites pass.

Phase 5 status below, kept for reference.

**Version 0.6: Regional Development Intelligence** (see REGIONAL_DEVELOPMENT_FRAMEWORK.md, EDA_RESEARCH.md, STRATEGIC_ALIGNMENT.md, ECONOMIC_DEVELOPMENT_EVALUATION.md, INDICATOR_REGISTRY.csv).
- **Framework:** an independent eight-dimension framework inspired by EDA's public themes; not endorsed by EDA.
- **New official data:**
  - ABS business counts, June 2023–2025;
  - DEWR SALM to the June quarter 2026;
  - RTA rents to the September quarter 2026;
  - QGSO projections, 2025 edition.
- **New visuals:** the opportunity matrix and population outlook in the story; scorecard, logic model, alignment and data availability matrices.
- **Verification:**
  - independent recalculation 509/509;
  - Vitest 14, pytest 16, Playwright 28 (local, preview and production);
  - claims C080–C100 added.
- **Lighthouse (production):** mobile 94/100/100/100 (LCP 2.8 s simulated), desktop 100/100/100/100.
- **Lab scroll profile (phase5):** iPhone at 4× CPU has 0 long tasks and a p99 of 16.8 ms.

Phase 4 status below, kept for reference.

**Version 0.5: motion design system and performance pass** (see MOTION_DESIGN_SYSTEM.md, PERFORMANCE_REPORT.md, UX_AUDIT.md, VISUAL_REGRESSION.md, CODEX_HANDOFF.md).
- Lab results:
  - iPhone 13 profile at 4× CPU: p99 frame time 33.4 → 16.8 ms; long tasks while scrolling 2 → 0; CLS 0.06 → 0.
  - React commits while scrolling 351 → 62; layouts 2,494 → 25.
- Lighthouse production: mobile 95/100/100/100, desktop 100/100/100/100.
- Tests: Vitest 14, pytest 12, Playwright 25 (local, preview and production); recalculation 470/470.
- Field data (RUM/CrUX) is not available; no physical-device or Safari profiling.

Phase 3 status below, kept for reference.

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

1. **HIGH** — Data: business entries and exits by LGA; building approvals; environmental baseline (emissions, small-scale solar); First Nations labour-force tables (with engagement).
2. **MEDIUM** — QGSO projections, age-sex ERP (SEIFA done in Phase 3); Codex reciprocal review of Phases 1–4 (Phase 4 checklist in CODEX_HANDOFF.md).
2b. **MEDIUM** — Mobile LCP 2.8 s (simulated): pre-render the opening text and/or lazy-load the intelligence section.
3. **MEDIUM** — Automatic deployment (wrangler-action or Git-connected project).
4. **LOW** — Further split of the MapLibre bundle; dasymetric dots (G-NAF); verified project coordinates.


## Independent economic review — 2 December 2026

See FINAL_SCIENTIFIC_AUDIT.md and ECONOMIC_INFERENCE_AUDIT.csv. Business stocks, SALM, RTA new-bond rents, SEIFA and projections are now available; earlier absence statements are historical. The review distinguishes reproducible arithmetic from economic identification. Removed mismatched-median ratio, committed-investment inference and projection-as-success criterion. No firm transition, binding labour constraint, local innovation, causal programme effect or community consultation is established.


## Forensic checkpoint — 4 December 2026

See [current forensic scope](FINAL_FORENSIC_AUDIT.md) and [housing reconciliation](HOUSING_DATA_RECONCILIATION.md). Earlier audit counts and sign-offs are historical, not proof of exhaustive current verification. Numeric occurrences and their current status are in FORENSIC_DATA_AUDIT.csv. Unknown original model/benchmark and source inconsistencies remain unresolved.
