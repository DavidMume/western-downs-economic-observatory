# Independent audit of the Codex implementation

Auditor: Claude (Claude Code), 1 December 2026, Australia/Brisbane. Status: **PROVISIONAL — SECOND AGENT REVIEW REQUIRED** (Codex has not reviewed Claude's changes).

## Initial state found

- Repository `/Users/juanmunoz/juan-david-portfolio/western-downs-economic-observatory`, nested inside the portfolio checkout but a separate Git repository. Branch `main` at `62f990c` ("feat: build reproducible bilingual Western Downs economic observatory"), identical to `origin/main`. The working tree was clean. The remote was **not empty** at audit time: Codex had pushed that one commit.
- Codex's `ACTIVE_SESSION.md` still said "active", but there were no file changes after the 21:14 commit and the user reported the usage-limit interruption. The session was treated as stale and taken over. A Vite dev server (port 4175) started by Codex was still running.
- Commit `62f990c` is the safe checkpoint of Codex's work. A scan found no secrets, `.env` files or credentials in tracked files. Raw archives (≈395 MB), `.venv`, `node_modules`, `dist` and `.agent-coordination` are git-ignored.
- Cloudflare Pages project `western-downs-economic-observatory` existed, with no deployments (the URL returned HTTP 522). Wrangler OAuth was still valid.

## Overall assessment of Codex's work

The statistical core is sound. All 455 originally published regional values were reproduced independently from the raw ABS archives (`scripts/audit_recalculate.py`). The only exceptions were one rounding discrepancy, caused by using recomputed rather than published rates, and a method-consistent dependency-ratio convention. LQ, HHI and shift-share are correctly specified. The six investment records match the source report row by row. The dot map is exact and reproducible.

No fabricated datasets, invented coordinates or invented jobs figures were found. The issues below are corrections and hardening, not fabrication.

## Findings

| ID | Severity | File | Description | Evidence | Impact | Correction | Regression test | Status |
|---|---|---|---|---|---|---|---|---|
| A-01 | HIGH | scripts/process_data.py; src/dashboard/Observatory.tsx | Participation and unemployment were recomputed from perturbed G46 counts instead of using the ABS-published G43 rates. Maranoa unemployment displayed 2.5% where the ABS publishes 2.4%. | `docs/independent_recalculation.csv`; G43 `Percent_Unem_loyment_P`=2.4 | A published figure disagreed with ABS QuickStats, which a Council reader can check directly | Use G43 for all rates | `tests/test_official_values.py::test_maranoa_uses_abs_published_rate_not_recomputed`; `validate_data.py` | Fixed |
| A-02 | HIGH | Observatory.tsx; docs/METHODOLOGY.md | The participation denominator was described as "all persons aged 15+" and "including not stated". G46 `P_Tot_Tot` excludes not-stated, and recomputing from it reproduces G43 exactly. | 15,841/26,596 = 59.56% = G43 59.6 | Incorrect methodological statement | Definitions rewritten in EN/ES and in METHODOLOGY | Claim C045–C046 | Fixed |
| A-03 | HIGH | src/App.tsx | Direct anchor links (e.g. `/#settlement`, the last URL Codex used) did not scroll, because sections render after data load. | Playwright: `#settlement canvas` never attached | Broken deep links from the portfolio and brief | Scroll to `location.hash` after data load | `e2e/site.spec.ts` anchor test | Fixed |
| A-04 | MEDIUM | scripts/analyse_documents.py | Project verification only checked that the name, value and status each appeared *somewhere* on the page, so a wrong pairing would pass. | Code review | Weak test of a primary-source claim | Row-level check (location, value as printed, status in the same row) | Runs in pipeline; `test_projects_match_report_rows` | Fixed |
| A-05 | MEDIUM | src/i18n/translations.ts | The non-affiliation disclaimer did not use the required wording. | Footer text | Compliance with stated publication requirement | Exact EN text plus ES translation | Vitest disclaimer test; Playwright EN/ES | Fixed |
| A-06 | MEDIUM | src/App.tsx | The Mesh Block −25 residual was attributed to "Census perturbation", a cause the ABS does not state for this comparison. | ABS documentation does not attribute it | Unsupported causal attribution | Reworded to "separately processed ABS outputs; not reconciled" | Claim C008 | Fixed |
| A-07 | MEDIUM | generate_brief.py; docs/ECONOMIC_DEVELOPMENT_BRIEF.md | The brief lacked the requested structure, had no Evidence→Mechanism→Opportunity→Risks→Investigation chain and no PDF, and `ECONOMIC_FINDINGS.md` was a verbatim duplicate. | File diff | Deliverable incomplete | Brief regenerated from data with 13 sections; 6-page PDF | Playwright brief/PDF test | Fixed |
| A-08 | MEDIUM | data gap | ERP was listed as pending although ABS Regional population 2024–25 (31 March 2026) was available. | ABS release page | Readers saw only 2021 data for a 2026 application | Added ERP 2001–2025 and 2024–25 components (`process_erp.py`), shown separately from Census counts | `test_known_official_values`; Vitest ERP/Census separation | Fixed |
| A-09 | LOW | translations.ts | The ES territory text ("al interior de Queensland") diverged from EN ("inland from Brisbane"). | Text comparison | Translation introduced a different statement | Aligned | — | Fixed |
| A-10 | LOW | App.tsx | "Median age … in both geographies" was hard-coded. | Code | Would silently go stale if the data changed | Now computed | — | Fixed |
| A-11 | LOW | index.html | Missing favicon produced a console 404; no share metadata. | Playwright console | Noise in the console check | favicon.svg, Open Graph tags, og.jpg | Playwright no-console-error test | Fixed |
| A-12 | LOW | SA2 map | Users may look for Dalby, which has no 2021 SA2 of its own (it sits in Wambo); about 7% of the Tara SA2 lies outside the LGA. | GIS overlay | Possible misreading | Note added in EN/ES | — | Fixed (documented) |
| A-13 | MEDIUM | RegionalMap.tsx | Basemap uses tile.openstreetmap.org directly. | Code | The OSM tile policy restricts heavy use | Documented; acceptable at portfolio traffic | — | Accepted risk (review if traffic grows) |
| A-14 | LOW | build | The `maps` chunk is 1.08 MB (300 kB gzip). | Vite warning | Slower first map on mobile | Already lazy-loaded by IntersectionObserver | — | Open (low priority) |
| A-15 | INFO | scripts/build_dots.py | Uniform sampling inside large Primary Production Mesh Blocks places dots on uninhabited land (9,681 residents in 181 such blocks). | MB_CAT21 summary | Visual over-dispersion in rural areas | Documented in GIS_VALIDATION; no dasymetric layer used | — | Documented limitation |

No CRITICAL issues were found: no invented data, no exposed secrets, and no incorrect headline conclusion.

## Hallucination check

All 54 inventoried claims are in `docs/CLAIM_AUDIT.csv`:

- 25 verified against a primary source
- 13 verified by reproducible calculation
- 4 supported interpretations, clearly labelled
- 5 partially supported, now labelled or corrected
- 4 incorrect, all corrected
- 3 removed or superseded

No reference was fabricated, and every cited page was opened and its text checked. The audit does not certify narrative text outside that inventory beyond the reading described here.

## Phase 2 (redesign, 1–2 December 2026)

Scope: design and UX only; data, formulas and audited conclusions unchanged (independent recalculation 460/460 after the redesign). Issues found and fixed during the phase:

| ID | Severity | Issue | Fix | Regression test |
|---|---|---|---|---|
| B-01 | HIGH | Interrupting a padded `flyTo`/`fitBounds` produced NaN coordinates; the throw inside a React effect unmounted the whole page | Padding set once; animations stopped before a new one; camera wrapped; error boundary around the map | Playwright atlas-step test (no page errors) |
| B-02 | HIGH | Map canvas collapsed to zero height: MapLibre's `.maplibregl-map{position:relative}` overrode the layout | Higher-specificity absolute positioning | Atlas canvas visible test |
| B-03 | MEDIUM | Deep links into the atlas landed off-target after web-font loading shifted the layout | Instant scroll, repeated after `document.fonts.ready` | Anchor test |
| B-04 | MEDIUM | Author's own draft copy (before publication) contained four inaccurate statements: incomes and rents "lower than neighbours" (actually between them); "most projects not yet operating" (3 of 6); a miscounted status breakdown; "bordered by" three councils (seven share the border) | All rewritten from computed values and checked by assertions | Claims C055–C066; Vitest EN/ES figure parity |
| B-05 | MEDIUM | First pyramid draft dropped the 90+ bands | Bands from 85 upward merged into "85+" | Visual review |
| B-06 | MEDIUM | WCAG contrast: gold text 4.4:1, terracotta text 3.3:1, gold on alternate card 4.2:1 | Text tokens darkened (≥ 5.4:1) | Lighthouse accessibility 97 |
| B-07 | LOW | Brief renderer emitted empty `<ul>` elements | Renderer fixed | Playwright `ul:empty` check |
| B-08 | LOW | Tablet layout let the step card cover the towns | Rising-card layout below 1000 px | 768 px visual review |

Custom domain: **not configured**. See DEPLOYMENT.md, "Custom domain (pending)".

## Phase 3 (continuous storytelling, 2 December 2026)

Data additions: SEIFA 2021 (IRSD; SA2 and LGA) and the Queensland ERP series 2001–2025. Independent recalculation: 470/470. New published statements: C067–C079.

| ID | Severity | Issue | Fix | Regression test |
|---|---|---|---|---|
| D-01 | MEDIUM | Draft step text said the 860 jobs outside the 19 divisions were "industry not stated". In fact 604 are inadequately described, 233 not stated and 23 are ABS cell adjustment. Claim C021's note listed only the 233. LQ and shares always used the correct 15,604 base | Wording corrected EN/ES; C021 note completed | Claim C072 asserted in the verification script |
| D-02 | MEDIUM | Mobile: cards scrolled over the visual, hiding it | Compact sticky stage above the text layer; anchor at 90% | 390 px visual review; overflow tests |
| D-03 | MEDIUM | Loading MapLibre at first paint dropped mobile Lighthouse performance to 68 (TBT 1.2 s) | Map loaded on first interaction or deep link | Lighthouse 95 |
| D-04 | LOW | The Playwright click on the sticky-header language button scrolled the page itself (test artefact; native clicks keep the position) | Test uses a native click | Language-position test |
| D-05 | LOW | The towns camera over-zoomed; duplicate Brisbane label; "−0" residual; inverted legend text colours; canvas labels clipped at narrow widths | Fixed | Visual review |

Statistical universes in the animation: Mesh Block dots (location, up to 20 people), the age table (no location, about 20 people), and jobs by place of work (about 10 workers). Each transition between them is an explicit, labelled reset. No point carries attributes from another dataset.
