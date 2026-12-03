# Data dictionary

All published numbers derive from original ABS cells or the formulas in METHODOLOGY.md. Numbers are identical in both languages. A raw observation table with source table/column is saved as Parquet locally.

| Field | Unit / universe | Source / definition |
|---|---|---|
| code | string | 2021 LGA prefix or STE 3; preserve identifiers as strings |
| population | persons, usual residents | G01 Tot_P_P; historical TSP T01 Tot_persons_Cxx_P |
| history | persons; 2011, 2016, 2021 | TSP on 2021 geography |
| medianAge | years | G02 Median_age_persons |
| income | AUD/week; households | G02 Median_tot_hhd_inc_weekly |
| rent | AUD/week; rented dwellings | G02 Median_rent_weekly |
| mortgage | AUD/month | G02 Median_mortgage_repay_monthly |
| householdSize | persons/household | G02 Average_household_size |
| age | male/female/persons, five-year bands | G04; independently perturbed cells |
| young, old, workingAge | persons, 0–14 / 65+ / 15–64 | sums of G01 published age bands |
| dependency | per 100 aged 15–64 | 100 × (young+old)/workingAge |
| employed / unemployed / labourForce | persons aged 15+, usual residence | G46 published totals |
| participation | percent of all persons aged 15+ | published labourForce / G46 P_Tot_Tot |
| unemployment | percent of labour force | G46 unemployed / published labourForce |
| bornAustralia | persons | G01 Birthplace_Australia_P, retained as published |
| year12 | persons | G01 High_yr_schl_comp_Yr_12_eq_P; not highest qualification |
| industries[].resident | employed people aged 15+ residing in region | G54 P_[industry]_Tot |
| industries[].workplace | employed people aged 15+ working in region | W09 [industry]_Tot_P |
| residentIndustryTotal / workplaceTotal | employed people incl. unclassified | G54 P_Tot_Tot / W09 Tot_P |
| residentClassifiedTotal / workplaceClassifiedTotal | employed people in 19 classified divisions | sum of A–S; excludes unclassified |
| residentLQ / workplaceLQ | ratio to Queensland | same basis, 19 classified divisions |
| residentHHI / workplaceHHI | dimensionless, 0–1 | sum of squared classified employment shares |
| industries[].history | employed residents | TSP T34, not G54 appended across years |
| shiftShare.state / mix / competitive | employed residents, change 2011–2021 | decomposition using Queensland classified employment |
| industries[].growth | percent | 100 × (2021/2011 − 1); null if base zero |
| geography.area | km² | ABS LGA AREASQKM21; original unsimplified metadata |
| social population/income/rent/participation/unemployment | SA2 whole-area measures | G01/G02/G43; G43 published rounded rates |
| mesh.population / dwellings | persons / dwellings | Mesh Block Counts Tables 3 and 3.1, selected 688 blocks |
| dot.properties.people | integer 1–20 | exact weight, per-block sum preserved |
| dot.properties.mb | 11-digit string | original Mesh Block code |
| projects.valueMillionAUD | AUD million, reported project estimate | 2026 report pp. 4 and 9; no executed spending inference |
| projects.status | source wording | Complete / Recently completed / Underway / Approved |
| projects.jobs / coordinates | null | unknown; not zero; not plotted |
| strategy.opportunity | authored interpretation | separate from official pillar name |

The downloadable wide JSON contains industry histories and results. `indicators.csv` is a tidy selected headline subset; it is not a complete export of all JSON fields. Mesh Block CSV retains original Person and Dwelling fields. A missing year shows unavailable; it is never interpolated.

## Added in the December 2026 audit

| Field | Definition | Source |
|---|---|---|
| region.erp.erp2024 / erp2025 | Estimated resident population at 30 June (2025 preliminary) | ABS 3218.0 DS0002 |
| region.erp.change / changePct | ERP change 2024–25 (persons, % as published to 1 dp) | DS0002 |
| region.erp.naturalIncrease / netInternal / netOverseas | Components of 2024–25 change | DS0002 |
| region.erp.series | ERP at 30 June by year; 2001–2025 for LGAs, 2024–2025 for Queensland | DS0004 Table 1 / DS0002 Table 8 |
| region.participation / unemployment | ABS-published Census rates (G43, 1 dp); previously recomputed from G46 | GCP G43 |
| indicators.csv metric `erp` | ERP series rows | DS0004 |


## Forensic checkpoint — 4 December 2026

See [current forensic scope](FINAL_FORENSIC_AUDIT.md) and [housing reconciliation](HOUSING_DATA_RECONCILIATION.md). Earlier audit counts and sign-offs are historical, not proof of exhaustive current verification. Numeric occurrences and their current status are in FORENSIC_DATA_AUDIT.csv. Unknown original model/benchmark and source inconsistencies remain unresolved.

Housing JSON: rent = A$/week median of new bonds; newBonds = count lodged in quarter; locality = RTA suburb or LGA name; type = workbook dwelling/bedroom category; period = quarter label; sheet/row/column and bondSheet/bondRow = original one-based cell references. Null is unavailable/suppressed, never zero.
