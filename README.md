# Western Downs: Anatomy of a Regional Economy

**An independent, bilingual investigation of regional Queensland by Juan David Muñoz Mendivelso — Economist & Data Scientist.**

**Live:** https://western-downs-economic-observatory.pages.dev · **Brief:** [web](https://western-downs-economic-observatory.pages.dev/brief) · [PDF](https://western-downs-economic-observatory.pages.dev/western-downs-economic-intelligence-brief.pdf) · **Audit:** [final audit report](docs/FINAL_AUDIT_REPORT.md) · [CLAUDE_AUDIT](docs/CLAUDE_AUDIT.md) · [claim inventory](docs/CLAIM_AUDIT.csv) · [independent recalculation](docs/INDEPENDENT_RECALCULATION.md)

> This is an independent research and portfolio project. It is not affiliated with, endorsed by, or commissioned by Western Downs Regional Council.

An editorial scrollytelling experience and a standalone economic observatory built from original ABS data and page-linked public documents. English is the default; Spanish is available without reloading. This is independent research, not an official or commissioned Council product.

![Real application — desktop](docs/screenshots/desktop-en.jpg)

## Council strategy tracking (December 2026)

The observatory reads Western Downs Regional Council's Economic Development Strategy 2023–2028 and Tourism & Destination Events Strategy as published, and tracks each official 2028 target against the latest observation with the same definition and provider — or says why none exists. Chapters: strategy vs Census location quotients, visitor economy, regional challenges, **Tracking Western Downs 2028** (pillars, Census baselines, growth paths, approvals, status of every target), target register, event-spending scenario tool, programme → indicator matrix and partner ecosystem. Data: `data/metadata/council_strategy.json` (curated, page-referenced) + `scripts/process_strategy.py`. See `docs/COUNCIL_STRATEGIC_ALIGNMENT.md` and `docs/BASELINE_RECONCILIATION.md`. Independent work: not a Council tool, not endorsed by Council or Economic Development Australia.

## What is implemented

- A continuous, scroll-driven data documentary (React + TypeScript + Vite): one persistent MapLibre map and one morphing canvas stage. The map flies from Australia to the Mesh Block; dots become a population pyramid, an ERP line, industry clusters, location quotients, a shift-share waterfall and investment bubbles, with every change of statistical universe labelled. Architecture: [STORYTELLING](docs/STORYTELLING.md) · design system: [REDESIGN](docs/REDESIGN.md) · narrative continuity: [NARRATIVE_CONTINUITY](docs/NARRATIVE_CONTINUITY.md) · motion and performance: [MOTION_DESIGN_SYSTEM](docs/MOTION_DESIGN_SYSTEM.md), [PERFORMANCE_REPORT](docs/PERFORMANCE_REPORT.md), [UX_AUDIT](docs/UX_AUDIT.md) · [screen recording](docs/media/story-scroll.webm).
- SEIFA 2021 (IRSD) for SA2s and councils; Queensland ERP 2001–2025 for an indexed comparison.
- Official ASGS Edition 3 / 2021 LGA boundaries; 688 Mesh Blocks with reproducible aggregate population dots.
- Census population 2011/2016/2021 on harmonised 2021 geography, age pyramid and demographic dependency.
- Four SA2 map layers: household income, rent, participation and unemployment.
- Nineteen industry divisions; residence/workplace employment switch; Queensland-relative LQ, HHI and resident shift-share.
- Six source-linked development records with reported status and value, without invented project coordinates or jobs.
- Council strategic-pillar matrix, evidence-based research opportunities, transparent limitations.
- Independent region/period/indicator comparisons; CSV downloads; source register; printable English Economic Development Brief.
- Centralised EN/ES translations, saved preference, localised values, reduced motion, keyboard controls and mobile layout.

- ABS Estimated Resident Population 2001–2025 and 2024–25 components, shown separately from Census counts.
- **Regional Development Intelligence** (Phase 5): an independent eight-dimension framework inspired by Economic Development Australia's public professional themes (not endorsed by EDA). It adds a Regional Industry Opportunity Matrix and a population outlook in the story, plus an interactive scorecard, a logic model, a strategic alignment matrix and a data availability matrix. New official data: ABS business counts 2023–2025, DEWR SALM to June 2026, RTA rents to September 2026 and QGSO projections (2025 edition). See [framework](docs/REGIONAL_DEVELOPMENT_FRAMEWORK.md) · [EDA research](docs/EDA_RESEARCH.md) · [alignment](docs/STRATEGIC_ALIGNMENT.md) · [evaluation](docs/ECONOMIC_DEVELOPMENT_EVALUATION.md) · [indicator registry](docs/INDICATOR_REGISTRY.csv).
- Independent recalculation of all 509 published regional values from raw ABS archives (`npm run audit:recalculate`), official-value tests and Playwright browser tests.

This is a **first public research release**, not the complete long-term research programme. ABS-consistent GRP, business entries and exits, environmental indicators, project-coordinate mapping and local NLP are pending. See [project status](docs/PROJECT_STATUS.md) and [limitations](docs/DATA_LIMITATIONS.md).

## Evidence at a glance

Western Downs recorded **33,843** usual residents in the 2021 Census, versus **31,591** in 2011 (+7.1%). The ABS estimates **35,452** residents at 30 June 2025 (ERP, preliminary; +0.6% in 2024–25). Agriculture had **2,732** workplace employed people and a classified-employment **LQ of 6.51** relative to Queensland. These Census measures describe structure and specialisation; they are not current population, productivity or causal estimates.

Source: original ABS 2021 GCP/TSP/WPP archives and ABS Regional population 2024–25. [Methods](docs/METHODOLOGY.md) · [Source register](data/metadata/sources.json) · [Economic findings](docs/ECONOMIC_FINDINGS.md).

## Run locally

```sh
npm ci
npm run dev
```

Node 22+ recommended. Build and check:

```sh
npm run typecheck
npm run lint
npm test
npm run validate:data
npm run build
npm run test:e2e        # Playwright (28 tests: story, motion, robustness, intelligence, 7 widths), uses installed Chrome
node e2e/perf-profile.mjs <url> <label>   # lab scroll profile (desktop + iPhone 4× CPU) → docs/perf-<label>.json
npm run audit:recalculate  # needs raw archives
```

The committed public data are sufficient to build the website without downloading national archives. To reproduce the analysis, use the Python sequence in [DEPLOYMENT.md](docs/DEPLOYMENT.md). Raw archives and local Parquet intermediates are ignored; original source URLs and SHA-256 hashes are tracked. `requirements-lock.txt` records the tested Python environment. No backend, commercial map key, local computer or language model is required by the published site.

## Structure

```text
├── data/{raw,processed,geo,metadata} # originals and Parquet locally; tracked provenance
├── scripts/                       # download, extract, geo, indicators, export, brief
├── tests/                         # economic identities and geography/source integrity
├── public/data/                   # small published JSON, GeoJSON and CSV subsets
├── public/brief.html              # printable professional brief
├── src/
│   ├── components/                # progressive map loading
│   ├── charts/                    # D3 geography, trend, pyramid and industry bars
│   ├── dashboard/                 # independent indicator comparison and CSV export
│   ├── maps/                      # MapLibre camera/layers/selection
│   ├── config/region.ts           # regional identity and comparator configuration
│   └── i18n/translations.ts       # centralised EN/ES copy
├── docs/                          # methodology, findings, limitations and deployment
└── .github/workflows/validate.yml  # reproducible offline frontend checks
```

## Extend

Edit translations in `src/i18n/translations.ts`; values remain in the shared dataset. Add an indicator by retaining original table/column, unit, universe, time period and geography in the Python extraction, then add its definition and dashboard option. Add a region to `CODES` in `scripts/process_data.py` and the region configuration; acquire matching source geometry and verify geographic nesting. The pipeline is modular but acquisition is not yet a national plug-and-play system.

Source inspection of `DavidMume/indice-chocorramo` informed the sticky narrative, centralised translation and saved-preference patterns. The original repository was read-only and left unchanged. No source assets or unrelated projects were modified.

![Real population-map view](docs/screenshots/population-map.jpg)

## Licence

Code: MIT. ABS data/derived geometry: CC BY 4.0 subject to ABS conditions. Council/TSBE documents retain their copyright and are linked rather than republished. OpenStreetMap attribution is retained. See [data sources and separate licences](docs/DATA_SOURCES.md).


## Economic inference review (2 December 2026)

The new [scientific audit](docs/FINAL_SCIENTIFIC_AUDIT.md) challenges earlier interpretations rather than treating reproducible statistics as proof of mechanisms. Read it with [the inference register](docs/ECONOMIC_INFERENCE_AUDIT.csv). The evidence catalogue is not a composite score or programme-impact evaluation.


### Current forensic review

Verification remains partial. The [forensic report](docs/FINAL_FORENSIC_AUDIT.md), [numeric occurrence inventory](docs/FORENSIC_DATA_AUDIT.csv) and [rental reconciliation](docs/HOUSING_DATA_RECONCILIATION.md) distinguish source evidence from unreviewed claims. Historical 509-check results are a bounded recalculation suite, not a certificate for the whole publication.
