# Data limitations and research backlog

Version 0.1 is a Census-based baseline plus 2026 document context, not a live economic monitoring system. The 2021 Census occurred during COVID-19 restrictions. Census snapshots cannot identify causal effects, current vacancies, labour shortages or current rents.

- Published independently adjusted totals do not always reconcile. Mesh Block population 33,818 versus LGA 33,843; exact original block totals are preserved. G01/G04/G46/G54/TSP/WPP can differ by small amounts. No unreported “balancing” adjustment is made.
- ERP (2025, preliminary) and Census counts (2021) are different measures; they are shown side by side, never joined into one growth series.
- The OpenStreetMap standard tile server is used for the basemap. Its usage policy discourages heavy use; acceptable for a low-traffic portfolio, but switch to a commercial or self-hosted tile source if traffic grows.
- Mesh Block points assume uniform distribution inside each polygon. They are aggregate cartography, never household locations. Rural blocks can cover extensive uninhabited land.
- SA2s are broad statistical geographies, not individual town boundaries. Wambo includes Dalby and rural surrounds; Miles–Wandoan combines communities. Representative-point selection is documented, not assumed to produce exact LGA partitions. Whole-area values retain their original scope.
- ABS 2021 area differs from the figure Council documents quote. The selected source/vintage is explicit.
- LQ and HHI use classified employment, exclude not-stated/inadequately described, depend on industry aggregation and are not productivity or welfare estimates. Shift-share is static/descriptive and sensitive to benchmark/base year.
- Project records are six selected examples. Status is report wording as at the 2026 document, not continuous verification. Project values are not executed spending; null jobs and coordinates are unknown.
- Council document PDF extraction can contain encoding errors. Curated records are page-checked; extraction is not a comprehensive audited project register.
- The UI is bilingual; original source titles, geography names, licences and some source metadata retain their official language. The professional printable brief is intentionally English.
- Browser basemap tiles and Google Fonts require external connections. Statistical GeoJSON/JSON is hosted locally; no commercial mapping key is required. OpenStreetMap attribution is retained. Basemap place labels are not a verified road network or travel-time analysis.

## Not delivered by this release

Age-sex annual ERP series; multi-year migration components (only 2024–25 is included); QGSO official projections; business counts/entries/exits/density; GRP and GRP per capita; building approvals; RTA quarterly rents; SA1/SEIFA; Moran’s I; housing affordability/stress; verified project coordinates and announced employment; complete town comparison; road distances/travel times; all Council annual/corporate/housing/action/framework documents; local NLP/Ollama; national multi-LGA acquisition.

These are pending, not claims that data are unavailable. The core sources were prioritised for a reproducible first public release. Some further official catalogues are recorded in DATA_SOURCES.md for acquisition; they have not all been downloaded or analysed. No simulated or commercially modelled substitute fills these gaps.

## Safe next steps

1. ~~Acquire annual ABS ERP~~ — done (ABS 3218.0, 2024–25; 2025 LGA boundaries, unchanged area). Next: age-sex ERP and multi-year migration components.
2. Add ABS business counts with suppression/rounding and definitions; compute business density using a compatible ERP denominator.
3. Add RTA rental series with geography, dwelling type, quarter and small-cell restrictions; never label Census rent current.
4. Download SEIFA at SA1; explain area disadvantage versus individual poverty and define spatial weights before Moran’s I.
5. Validate site coordinates against original planning/energy sources before project mapping.
6. Add full Council evidence matrix with exact adopted KPIs, document pages and date.
7. Optional local NLP only after the statistical baseline is audited. Model extractions must cite original page/spans and pass exact-value checks.


## Independent economic review — 2 December 2026

See FINAL_SCIENTIFIC_AUDIT.md and ECONOMIC_INFERENCE_AUDIT.csv. Business stocks, SALM, RTA new-bond rents, SEIFA and projections are now available; earlier absence statements are historical. The review distinguishes reproducible arithmetic from economic identification. Removed mismatched-median ratio, committed-investment inference and projection-as-success criterion. No firm transition, binding labour constraint, local innovation, causal programme effect or community consultation is established.

## Council strategy tracker — 3 December 2026

- Only two of 14 targets (residential approvals, ERP) can be tracked like for like with open data today; three await the 2026 Census (first results 2027).
- Licensed or unpublished series: NIEIR (GRP, local jobs, health workforce, the strategy's LQs), REIQ vacancy by LGA, ADII LGA scores, Regional Wellbeing Survey. Marked "Latest comparable observation unavailable".
- Youth unemployment: the QGSO modelled SA4 series is revised monthly; the strategy's 11.4% baseline month is unknown.
- Approvals are nominal values of approvals, not completions or volumes.
- Business counts are a proxy for "new business and innovation"; growth is computed within one ABS release.
- Visitor numbers: NVS→DoTS break (January 2025). TRA LGA profile values not extracted. No verified event attendance.
- The 10-year average of approvals quoted by the strategy (A$42.2m) needs data before 2018–19, not yet retrieved.
- Programme effects are not evaluated; the programme matrix proposes methods only.


## Forensic checkpoint — 4 December 2026

See [current forensic scope](FINAL_FORENSIC_AUDIT.md) and [housing reconciliation](HOUSING_DATA_RECONCILIATION.md). Earlier audit counts and sign-offs are historical, not proof of exhaustive current verification. Numeric occurrences and their current status are in FORENSIC_DATA_AUDIT.csv. Unknown original model/benchmark and source inconsistencies remain unresolved.

Business sizes now use official published marginal counts, not sums of industry-size cells. Queensland industry composition still sums available LGA rows; missing/suppressed local cells are omitted, not evidence of zero activity. Published total and classified row sum are deliberately separate.
