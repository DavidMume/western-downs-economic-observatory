# Economic development evaluation (Phase 5)

This document covers how the new analysis can, and cannot, be used to evaluate economic development. It reflects the measurement themes in EDA's public outline of module 1.3: the breadth of techniques, their data requirements, outputs and limitations. It also reflects the Roundtable call for "impact evaluation frameworks based on theory of change" (see EDA_RESEARCH.md). The methods themselves are standard and are not EDA-specific.

## 1. Logic model (theory of change)

| Inputs | Activities | Outputs | Outcomes | Long-term impact |
|---|---|---|---|---|
| Council economic development budget and staff; state and federal programmes; industry partners; open evidence base | Business retention and expansion visits; investment facilitation and supplier development; skills partnerships; housing and planning advocacy | Businesses assisted; enquiries facilitated; training places matched to employer needs (programme records, not public) | Businesses and employing share (ABS, annual); unemployment (SALM, quarterly); participation (Census); rents for new tenancies (RTA, quarterly) | Population retained within or above the projection range; more diversified employment (HHI, LQ); less area disadvantage (SEIFA, income) |

- **Attribution.** Outcome indicators move for many reasons, so no change is attributed to Council activity.
- **What a credible evaluation would add:**
  - programme output records;
  - a pre-registered comparison: Toowoomba, Maranoa and South Burnett are already benchmarked, and could serve as a synthetic-control donor pool together with other inland Queensland LGAs;
  - a timeline of interventions.

## 2. Regional Industry Opportunity Matrix

- **Universe:** employed residents by industry (ABS Census Time Series Profile T34; 2021 LGA boundaries). The same universe is used for both axes.
- **Horizontal axis:** location quotient (2021) = the region's industry share ÷ Queensland's share. Log scale, so 0.5 and 2 are equally far from 1.
- **Vertical axis:** relative employment growth = (E₂₀₂₁/E₂₀₁₁ − 1)ᵣ − (E₂₀₂₁/E₂₀₁₁ − 1)_Qld, in percentage points. This is algebraically the shift-share competitive residual divided by 2011 employment. The identity is asserted for every industry in `scripts/process_development.py` and `tests/test_development.py`.
- **Bubble area:** employed residents in 2021.
- **Colour:** a transparent grouping of ANZSIC divisions:
  - primary (A, B);
  - industrial and logistics (C, D, E, F, I);
  - population-serving (G, H, P, Q, R, S);
  - business and public services (J, K, L, M, N, O).
- **Quadrant boundaries:** fixed at LQ = 1 and a zero growth gap. They are not fitted to the data, so they cannot be tuned to produce a desired result.
- **Result:** two industries are specialised and outpacing Queensland: utilities (LQ 2.58, +20.4 pp) and wholesale (LQ 1.09, +15.1 pp). Agriculture (7.24, −11.1 pp) and mining (1.70, −34.9 pp) are specialised but grew more slowly than statewide.

**Limitations:**
1. Two Census endpoints miss the 2013–2015 gas-construction peak, so mining and construction growth is endpoint-dependent.
2. The residence-based universe differs from jobs located in the region, which the earlier chapters use (Census W09).
3. Industries with fewer than 100 workers (information media, arts and recreation) are marked as volatile.
4. LQ measures concentration, not productivity or competitiveness.
5. Division level hides sub-industries. For example, "utilities" combines electricity generation and water.
6. The quadrants describe 2011–2021 and are not a ranking or recommendation.

## 3. Scorecard without a composite index

The scorecard shows each indicator with its period, source and comparison regions. No composite score or ranking is calculated, because:
- the indicators have different units and meanings;
- several are ratios of medians or model-based estimates;
- any weighting would be arbitrary.

A composite (for example, a regional development index) would need a published method, sensitivity analysis to the weights and an uncertainty statement. That is outside this release.

## 4. Data availability

| Dimension | Status | Measured now | Next data |
|---|---|---|---|
| Business growth | Measured | ABS business counts 2023–2025, density, employing share | Entries, exits and survival by LGA |
| Investment attraction | Partly measured | Verified pipeline (Western Downs only) | ABS non-residential building approvals; state major-projects register |
| Workforce development | Measured | SALM quarterly to June 2026; Census participation | Regional vacancies (JSA IVI); VET by residence |
| Innovation and digital | Partly measured | Knowledge-intensive services share (proxy) | Business survey; broadband; R&D and patents by postcode |
| Economic inclusion | Measured | SEIFA, income, Census unemployment | First Nations labour-force tables, with engagement |
| Regional resilience | Partly measured | HHI; ERP change | Subdivision employment; disaster-recovery records |
| Housing and liveability | Partly measured | RTA rents to September 2026; rent-to-income ratio; QGSO projections | Rental vacancy; dwelling approvals; QGSO dwelling projections |
| Environmental sustainability | Not yet measured | — | Modelled LGA emissions (after method review); CER postcode data with concordance |

## 5. Economic impact scenarios: not built

The EDA-commissioned sector impact report derives A$3.94–4.12 per A$1 from national fiscal multipliers applied to aggregate local-government spending under assumed activity splits (EDA_RESEARCH.md). Using it for Western Downs would transfer a national macro multiplier to a small open regional economy, with an invented spending base. A responsible local scenario tool would need three things:
1. the Council's actual expenditure by activity;
2. a documented regional input–output table, with leakage adjustments;
3. ranges rather than point estimates.

Until then, the site explains the method and does not offer a calculator.

## 6. Datasets added in Phase 5 and their checks

| Dataset | Check | Result |
|---|---|---|
| ABS 8165.0 data cube 10 (June 2023–2025) | Queensland LGA rows sum to the published state total within 0.1% (ABS perturbation); published LGA totals used | Pass (2023 difference: 94 businesses) |
| DEWR SALM smoothed LGA (to June quarter 2026) | Rate = unemployed ÷ labour force for every quarter (±0.05) | Pass |
| RTA median rents (to September quarter 2026) | Exactly one "All dwellings" row per region; state series aligned to the LGA quarters | Pass |
| QGSO projections, 2025 edition | 2021 base equals the audited ABS ERP 2021 for every region | Pass (Western Downs 34,351) |
| Independent recalculation | 39 new published values re-read with openpyxl | 509/509 match |
| SEIFA | Already integrated in Phase 3 | Unchanged |
