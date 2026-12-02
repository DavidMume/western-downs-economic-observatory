# Regional Economic Development Framework (Phase 5)

This is an **independent analytical framework proposed by the author**. Its themes are inspired by Economic Development Australia's public professional material (see EDA_RESEARCH.md). EDA has not endorsed, accredited or prescribed it. It is aligned with the official pillars of the Western Downs Economic Development Strategy 2023–2028 (see STRATEGIC_ALIGNMENT.md).

Every figure below is generated from `public/data/observatory.json`. The figures are recalculated independently in `scripts/audit_recalculate.py` and listed in CLAIM_AUDIT.csv (C080–C099). Indicator definitions, sources and limitations are in INDICATOR_REGISTRY.csv, which is generated from the same registry the site uses.

## Principles

1. **Official data, stated universes.** Each indicator names its dataset, geography and reference period. Universes are never mixed silently: Census jobs located in the region, employed residents, SALM model-based estimates and RTA new bonds are all different.
2. **Benchmarks, not rankings.** Western Downs is shown against Toowoomba, Maranoa, South Burnett and Queensland. No composite score is calculated, because the indicators measure different things and no defensible weighting exists (the same reason EDA's awards reference, a regional HDI, requires a published method).
3. **Gaps are shown, not filled.** Dimensions without audited LGA data are marked *not yet measured*, with the data needed next.
4. **Descriptive, not causal.** Changes in outcome indicators are not attributed to any programme (see ECONOMIC_DEVELOPMENT_EVALUATION.md).

## Benchmark table (latest values)

| Indicator | Western Downs | Toowoomba | Maranoa | South Burnett | Queensland |
|---|---|---|---|---|---|
| Businesses, June 2025 (ABS 8165.0) | 5,215 | 17,994 | 2,638 | 3,471 | 524,024 |
| Businesses per 1,000 residents, June 2025 | 147.1 | 96.6 | 197.3 | 98.9 | 92.4 |
| Change in businesses, June 2023–June 2025 | +4.5% | +3.5% | +0.9% | +3.7% | +5.4% |
| Share of businesses with employees, June 2025 (%) | 30.6 | 35.1 | 28.2 | 30.0 | 38.0 |
| SALM unemployment rate, 2026-06 (%) | 3.9 | 3.6 | 2.3 | 5.1 | 4.1 |
| Labour-force participation, Census 2021 (%) | 59.6 | 60.1 | 65.6 | 47.2 | 61.6 |
| Knowledge-intensive services, share of local jobs 2021 (%) | 4.2 | 8.0 | 4.3 | 3.6 | 10.6 |
| SEIFA IRSD decile (Australia), 2021 | 3 | 6 | 7 | 2 | — |
| Median weekly household income, 2021 (A$) | 1,374 | 1,461 | 1,588 | 1,045 | 1,675 |
| Census unemployment rate, 2021 (%) | 4.6 | 5.0 | 2.4 | 5.6 | 5.4 |
| Industry concentration of local jobs (HHI), 2021 | 0.085 | 0.093 | 0.087 | 0.092 | 0.080 |
| Population change, 2020–2025 (ERP) | +3.1% | +7.3% | +3.7% | +6.6% | +9.8% |
| Median rent, new bonds, 2026-Sep (A$/week) | 470 | 550 | 425 | 460 | 650 |
| Median rent ÷ median household income, 2021 (%) | 17.5 | 20.5 | 13.9 | 23.4 | 21.8 |
| Projected population change 2021–2046, medium (QGSO 2025 edn) | +7.4% | +24.7% | +1.0% | +10.7% | +39.6% |

SALM for Queensland is the sum of all Queensland LGA estimates, not the ABS Labour Force Survey state rate. SEIFA has no state score.

## Historical trends (Western Downs)

- **Businesses:** 4,992 (June 2023) → 5,090 (2024) → 5,215 (2025).
- **SALM unemployment (smoothed):** 4.0% (June 2016), 7.4% (June 2021), 3.8% (June 2025), 3.9% (June 2026). The series starts in December 2010 at 3.9%.
  The SALM estimate for June 2021 differs from the Census rate for August 2021 (4.6%). They are different collections: SALM is a model benchmarked to the Labour Force Survey and smoothed over four quarters, whereas the Census is a self-reported count in one week. Compare each series only with itself.
- **Median rent for new bonds (all dwellings):** A$230 (Sep 2016), A$280 (Sep 2021), A$420 (Sep 2025), A$470 (Sep 2026).
- **Population (ERP):** 28,715 (2001) → 32,365 (2011) → 34,351 (2021) → 35,452 (2025, preliminary). Projections for 2046: low 33,902, medium 36,909, high 40,450.
- **Industries, 2011–2021:** see the opportunity matrix (ECONOMIC_DEVELOPMENT_EVALUATION.md) and the shift-share chapter.

## The eight dimensions

### Business growth

- **Economic rationale:** Most new regional jobs come from existing local firms growing. The count, density and size mix of businesses show the depth of that base.
- **Indicators:** Businesses (all sizes) (measured); Businesses per 1,000 residents (measured); Change in businesses, June 2023 to June 2025 (measured); Share of businesses with employees (measured).
- **Official data sources:** ABS Counts of Australian Businesses (8165.0), data cube 10; ABS ERP.
- **Geographic coverage:** LGA, 2021 ASGS; Queensland.
- **Historical trend and current evidence:** see the tables above. The site's scorecard shows the latest value, reference period and trend line per region.
- **Benchmark:** Toowoomba, Maranoa, South Burnett and Queensland, where the indicator exists for them.
- **Potential development opportunity (author):** A high density of small, mostly non-employing businesses (farms). A retention-and-expansion programme could target the step from non-employing to employing business, measured each June.
- **Limitations:** Registered address, not trading location; ABS perturbation of small cells; no LGA entries, exits or survival in this cube.

### Investment attraction

- **Economic rationale:** Major projects drive construction demand, supply contracts and housing pressure, and sometimes lasting operational jobs.
- **Indicators:** Verified major projects in the pipeline (partial).
- **Official data sources:** WDRC Development Status Report 2026 (verified projects).
- **Geographic coverage:** Western Downs only.
- **Historical trend and current evidence:** see the tables above. The site's scorecard shows the latest value, reference period and trend line per region.
- **Benchmark:** Toowoomba, Maranoa, South Burnett and Queensland, where the indicator exists for them.
- **Potential development opportunity (author):** Four of six verified projects are battery storage. Workforce and accommodation planning by project phase; a local-supplier register.
- **Limitations:** No comparison-region pipeline; proponent values not summed; jobs unverified. Not yet measured: building approvals (ABS), state major-projects register.

### Workforce development

- **Economic rationale:** Labour availability is usually the binding constraint on regional growth.
- **Indicators:** Unemployment rate (SALM, smoothed) (measured); Labour-force participation (measured).
- **Official data sources:** DEWR SALM (quarterly); ABS Census 2021 G43.
- **Geographic coverage:** LGA; Queensland (aggregate of LGAs for SALM).
- **Historical trend and current evidence:** see the tables above. The site's scorecard shows the latest value, reference period and trend line per region.
- **Benchmark:** Toowoomba, Maranoa, South Burnett and Queensland, where the indicator exists for them.
- **Potential development opportunity (author):** Match training to measured employer demand (Council Regional Workforce Plan). Read SALM year on year.
- **Limitations:** SALM is modelled and smoothed; participation is a 2021 snapshot; no vacancy or skills data by LGA here.

### Innovation and digital transformation

- **Economic rationale:** Productivity growth depends on technology and knowledge services; in farm and energy regions much of it is internal to firms.
- **Indicators:** Jobs in knowledge-intensive services (information, finance, professional) (partial).
- **Official data sources:** ABS Census 2021 W09 (proxy only).
- **Geographic coverage:** LGA; Queensland.
- **Historical trend and current evidence:** see the tables above. The site's scorecard shows the latest value, reference period and trend line per region.
- **Benchmark:** Toowoomba, Maranoa, South Burnett and Queensland, where the indicator exists for them.
- **Potential development opportunity (author):** Official LGA statistics cannot see agtech or digital adoption. A business survey or research partnership comes first.
- **Limitations:** The proxy measures industry structure, not innovation.

### Economic inclusion

- **Economic rationale:** Growth that bypasses disadvantaged places is weaker and less durable.
- **Indicators:** SEIFA IRSD decile (Australia) (measured); Median weekly household income (measured); Census unemployment rate (measured).
- **Official data sources:** ABS SEIFA 2021; Census 2021 G02, G43.
- **Geographic coverage:** LGA and SA2; Queensland (except SEIFA).
- **Historical trend and current evidence:** see the tables above. The site's scorecard shows the latest value, reference period and trend line per region.
- **Benchmark:** Toowoomba, Maranoa, South Burnett and Queensland, where the indicator exists for them.
- **Potential development opportunity (author):** Tara SA2 is in national decile 1: place-based programmes and social or local procurement in major projects, with the community.
- **Limitations:** No First Nations participation measure yet; SEIFA describes areas, not people.

### Regional economic resilience

- **Economic rationale:** Concentrated economies are more exposed to commodity cycles, drought and the energy transition.
- **Indicators:** Industry concentration of local jobs (HHI) (partial); Population change, 2020 to 2025 (measured).
- **Official data sources:** ABS Census 2021 W09 (HHI); ABS ERP.
- **Geographic coverage:** LGA; Queensland.
- **Historical trend and current evidence:** see the tables above. The site's scorecard shows the latest value, reference period and trend line per region.
- **Benchmark:** Toowoomba, Maranoa, South Burnett and Queensland, where the indicator exists for them.
- **Potential development opportunity (author):** Both specialisations (agriculture, energy) carry transition and climate exposure. Test diversification against supply-chain evidence.
- **Limitations:** Division-level concentration is coarse; no disaster-loss or recovery data.

### Housing and liveability

- **Economic rationale:** Housing cost and supply decide whether project workers can live locally; projections set future demand.
- **Indicators:** Median weekly rent, new bonds (all dwellings) (measured); Median rent as a share of median household income (partial); Projected population change to 2046 (medium series) (measured).
- **Official data sources:** RTA median rents (quarterly); Census 2021; QGSO projections 2025 edn.
- **Geographic coverage:** LGA; Queensland.
- **Historical trend and current evidence:** see the tables above. The site's scorecard shows the latest value, reference period and trend line per region.
- **Benchmark:** Toowoomba, Maranoa, South Burnett and Queensland, where the indicator exists for them.
- **Potential development opportunity (author):** Align housing supply with project workforce peaks and the projection range.
- **Limitations:** RTA covers new bonds only; small samples; projections are scenarios.

### Environmental sustainability

- **Economic rationale:** The energy transition is reshaping the investment pipeline; environmental limits affect agriculture directly.
- **Indicators:** Territorial greenhouse-gas emissions by sector (gap); Small-scale solar installations (gap).
- **Official data sources:** None audited yet.
- **Geographic coverage:** —.
- **Historical trend and current evidence:** see the tables above. The site's scorecard shows the latest value, reference period and trend line per region.
- **Benchmark:** Toowoomba, Maranoa, South Burnett and Queensland, where the indicator exists for them.
- **Potential development opportunity (author):** Build an audited emissions and energy baseline before setting targets.
- **Limitations:** No audited LGA environmental series; candidates need method review (modelled LGA emissions, postcode solar data).
