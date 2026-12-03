# Scientific validation

## Measures and definitions

| Measure | Definition used | Assessment |
|---|---|---|
| Census population | G01 usual residents, 2021; TSP T01 2011/2016/2021 on 2021 geography | Valid. Comparable periods on a single geography |
| ERP | ABS 3218.0, 30 June, 2025 LGA boundaries (WD area unchanged) | Valid. Kept as a separate series from Census counts |
| Growth | 100 × (P₁/P₀ − 1), stated as decade or one-year change | Valid. Not annualised unless stated |
| Dependency | (0–14 + 65+)/15–64 × 100, G01 bands | Valid. Labelled as age structure, not economic dependency |
| Participation / unemployment | ABS G43 published rates | Corrected (A-01) |
| LQ | (eᵢ/e)/(Eᵢ/E), 19 ANZSIC divisions, same basis for region and Queensland; not-stated excluded from both | Valid. Agricultural specialisation is supported on both bases (workplace 6.51, resident 7.24) |
| HHI | Σ sᵢ² on a 0–1 scale over 19 divisions (minimum 1/19 ≈ 0.053) | Valid. Scale and categories documented |
| Shift-share | Classic 3-component, residents (T34), Queensland benchmark | Valid. The identity holds exactly; the residual is labelled descriptive |
| Investment | 6 rows from the 2026 Development Status Report | Valid. Not summed across statuses |

## Conceptual distinctions enforced in text

- Specialisation (LQ) is not productivity.
- Workplace and resident employment are different universes, and their difference is not vacancies or commuting.
- Reported project values are not realised investment.
- Council-cited GRP is a third-party estimate, not ABS data.
- Opportunities are hypotheses with risks and further-investigation steps; none is presented as causal.

## Not applied, deliberately

No econometric model is fitted. With five regions and a single Census cross-section, inference would be unsupported. Moran's I is not computed: four SA2s do not support spatial inference. No uncertainty intervals are reported, because Census counts are complete enumerations with confidentiality adjustment, not samples.

## Test suite quality

The original tests mostly checked internal consistency (identities, file presence and checksums). The audit added the following:

- Tests against independently read official values (`tests/test_official_values.py`).
- A full independent recalculation run as a test.
- An ERP/Census separation test and a disclaimer test (Vitest).
- 8 real-browser Playwright tests: console errors, anchors, EN/ES persistence with identical figures, observatory unavailable periods, overflow at 375/768/1440 px, and that the brief/PDF are served.


## Forensic checkpoint — 4 December 2026

See [current forensic scope](FINAL_FORENSIC_AUDIT.md) and [housing reconciliation](HOUSING_DATA_RECONCILIATION.md). Earlier audit counts and sign-offs are historical, not proof of exhaustive current verification. Numeric occurrences and their current status are in FORENSIC_DATA_AUDIT.csv. Unknown original model/benchmark and source inconsistencies remain unresolved.
