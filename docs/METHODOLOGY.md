# Methodology / Metodología

Release: 1 December 2026. Author: Juan David Muñoz Mendivelso. Independent research; no Council commission or endorsement.

## English

### Evidence and geography

The statistical core is the ABS 2021 Census: General Community Profile (GCP), Time Series Profile (TSP) and Working Population Profile (WPP). Original CSV archives are downloaded, not scraped from summary charts. Source filenames, original/download URLs, retrieval timestamps, byte sizes, licences and SHA-256 hashes are in `data/metadata/sources.json`. Raw archives are excluded from Git; published subsets are committed. Unknown publication dates are explicitly null rather than inferred from retrieval or file dates.

Use LGA37310 (Western Downs), LGA36910 (Toowoomba), LGA34860 (Maranoa), LGA36630 (South Burnett) and STE 3 (Queensland). Codes were matched to the 2021 ABS boundary attributes. Toowoomba supplies a neighbouring service-centre comparison, Maranoa an inland agriculture/resource comparison, South Burnett a regional agriculture/energy comparison, and Queensland the statewide employment benchmark. These are purposive comparators, not a statistically matched control group; size, remoteness and industry mix differ.

All published Census comparisons use 2021 geography, ASGS Edition 3. The 2021 TSP contains ABS-harmonised 2011, 2016 and 2021 observations. Do not append Edition 4 data without a correspondence and an explicit comparability assessment. Dalby in Edition 4 is not an interchangeable label for the Edition 3 Wambo SA2. The four SA2s displayed are Chinchilla, Miles–Wandoan, Tara and Wambo. Whole-area medians are displayed; polygons are not clipped to create invented local medians. SA2 selection uses a representative point inside the LGA and must be reviewed if another region is added.

GDA2020 source geometry is projected to Australian Albers (EPSG:3577) for sampling and simplification, then to WGS84 (EPSG:4326) for web publication. Published LGA area uses the ABS `AREASQKM21` attribute (37,922.5007 km²), not an area measured on simplified polygons. Council documents quote 37,937 km²; differing geographic vintages/definitions are not silently substituted. Simplification tolerance: LGA 250 m, SA2 100 m, state 3,500 m. Invalid geometries are repaired using Shapely/GeoPandas make_valid; null/non-spatial records are excluded. Statistical counts never derive from simplified polygon area.

### Population, age and housing

Census population is usual residents, not estimated resident population (ERP), visitors or current population. ERP is published separately (next subsection) and never joined to the Census series. TSP T01 supplies the historical series. Growth = 100 × (P_end / P_start − 1); the published headline is total decade growth, not an annual growth rate. CAGR, if added, is (P_end/P_start)^(1/years) − 1.

Age pyramid: G04 five-year groups, separately published male/female counts. Census sex categories are those in the original source. Dependency ratio = 100 × (P_0–14 + P_65+) / P_15–64, with G01 age groups summed independently. Perturbation may mean the age totals do not equal headline population. Working age is a demographic convention, not the labour force. Labour force is employed plus unemployed people aged 15+ (G46). **Published participation and unemployment rates are the ABS-computed G43 values (one decimal)**, not recomputations. The G46 denominator `P_Tot_Tot` excludes persons whose labour-force status was not stated (recomputing from it reproduces G43 for Western Downs: 59.56% → 59.6%). Recomputation from independently perturbed counts can round differently (Maranoa unemployment 2.48% → 2.5% versus ABS 2.4%), so the source rate is used (Claude audit, Dec 2026). Unemployment denominator is labour force. These Census measures are not current official Labour Force Survey estimates.

G02 medians retain their original universes. Weekly household income (AUD) and weekly rent (AUD) describe different populations. No ratio of these medians is labelled housing stress. Mortgage repayments are monthly, never divided by weekly income without unit conversion. Medians are never averaged over SA2s. No affordability causal model is fitted.

### Estimated resident population (added Dec 2026 audit)

ABS *Regional population, 2024–25* (cat. 3218.0, released 31 March 2026): data cube 32180DS0004 (ERP at 30 June 2001–2025, LGA, Table 1) and 32180DS0002 (2024–25 components: natural increase, net internal and net overseas migration; Queensland LGAs Table 3, states Table 8). Estimates use 2025 LGA boundaries; Western Downs' area (37,922.5 km²) is unchanged from ASGS 2021. 2025 is preliminary; 2022–2024 were revised in this release. `scripts/process_erp.py` asserts ERP2025 − ERP2024 = published change, and that both cubes agree. Components are one year and do not establish a trend. ERP adjusts for net Census undercount and residents temporarily overseas, so ERP (35,452 in 2025) and Census counts (33,843 in 2021) are not comparable as a growth series.

### Population dots

The 2021 Mesh Block count workbook, Queensland Tables 3 and 3.1, is joined one-to-one to original Mesh Block geometry by 11-digit code. Mesh Blocks are selected by an interior representative point inside the LGA; an additional projected intersection-area check requires at least 99.9% containment for every selected polygon. 688 blocks are selected.

For block population n, generate floor(n/20) points with weight 20 and, when n mod 20 > 0, one point with that exact remainder. Seed NumPy's generator with 37310, sort blocks by code and draw uniformly from each projected polygon’s bounding box with rejection until strictly inside; also require the reprojected candidate to remain inside the original geographic polygon, preventing projection-edge artefacts. The maximum sampling attempts is 100,000 per point; failure raises an error. The sum of point weights equals each block’s original count. Point radius distinguishes smaller remainders; it does not imply a proportional area chart. No location represents an address or individual. The method assumes a uniform distribution within each block, which is unrealistic in large rural blocks and must be interpreted only at aggregate scale.

Mesh Block sum: 33,818 persons; LGA headline: 33,843. Difference: −25. Both are independently adjusted Census products. Preserve the source totals instead of rescaling dots to conceal the difference. Dwelling total is the Mesh Block product definition, not an estimate of occupied households or available rentals.

### Industry specialisation

ANZSIC divisions A–S (19 classified industries) are used consistently. Inadequately described and not stated employment are excluded from both region and state classified denominators. The all-industry published totals remain visible separately. Residence: GCP G54; workplace: WPP W09. Their totals and meanings differ. Workplace records count employed people, not full-time-equivalent positions or vacancies. No commuting claim follows from subtraction.

For industry i, LQ_i = (e_i / Σ_i e_i) / (E_i / Σ_i E_i), where lowercase is the selected region and uppercase is Queensland, using the same residence/workplace basis and the same 19 classified industries. LQ > 1 indicates above-benchmark employment concentration. It is neither productivity nor a multiplier, causal effect or forecast.

HHI = Σ_i (e_i / Σ_i e_i)^2, unscaled, range [1/19, 1]. Higher values mean more concentration across these broad divisions. The inverse HHI can describe an effective number of equally sized industries; neither is a welfare index. Different industry aggregation changes the value. No antitrust thresholds are applied to regional employment.

### Shift-share

Use TSP T34 employed residents, 2011 to 2021, 19 classified industries. Do not mix G54 2021 observations into the historical calculation. Queensland growth uses the classified industry sum in both years. Let g = E_1/E_0 − 1 and g_i = E_i1/E_i0 − 1.

- State effect NS_i = e_i0 × g.
- Industry mix IM_i = e_i0 × (g_i − g).
- Regional residual RS_i = e_i1 − e_i0 × (1 + g_i).
- Identity: Δe_i = NS_i + IM_i + RS_i.

A zero regional base is valid (residual equals final employment); a zero state industry base requires a missing result and explicit handling before adding such an industry. The current selected industries have positive state bases. Growth rates are descriptive. Static shift-share is sensitive to base year, industry aggregation and the benchmark. The residual is not causal evidence of competitiveness.

### Documents and projects

Downloaded originals: Economic Development Strategy 2023–2028, Regional Workforce Plan 2025–2028 and Council-hosted TSBE Development Status Report 2026. pypdf extracts text page by page. Each selected project is verified at row level: the location, value (as printed, e.g. `1,000`) and status must lie in the same table row, from the project name to the first status keyword that follows it (strengthened from page-level co-occurrence in the Dec 2026 audit). Six manually curated project records have null employment and coordinates because these fields were not verified. Text locations preserve the report; no geocoding or invented points. Status is as reported in 2026, not a verified live construction status. “Underway” is retained; it is not automatically recoded “under construction”. Approved is not operating; completed does not verify expenditure. Values are reported project estimates in millions of AUD. No portfolio investment total is computed.

The five Council pillars (Strategy p. 5) are official. Indicator links and opportunities are the author’s interpretation. The matrix is not an evaluation against adopted numerical KPIs. Other requested Council documents and full project coverage remain pending. No model generated findings are published. Ollama is optional future tooling and is not needed to serve the website.

### Statistical limits

No causal econometrics, uncertainty interval, Moran’s I or locally estimated GRP is claimed. (Corrected in the final audit, Dec 2026: business counts per 1,000 residents, QGSO projections, SEIFA, DEWR SALM and RTA new-bond rents have been published since Phases 3 and 5; each keeps its own universe and date, as documented in REGIONAL_DEVELOPMENT_FRAMEWORK.md and INDICATOR_REGISTRY.csv.) Spatial autocorrelation would require an appropriate area sample, declared weights (contiguity/distance and islands), permutation inference and sensitivity checks. Four SA2s do not justify a robust regional spatial inference. Missing cells are not zero; the dashboard refuses to display 2021 income as 2011 income. Original independently perturbed cells may differ across tables.

### Academic references

- Isserman, A. M. (1977). The Location Quotient Approach to Estimating Regional Economic Impacts. Journal of the American Institute of Planners, 43(1), 33–41. https://doi.org/10.1080/01944367708977758
- Dunn, E. S. Jr. (1960). A Statistical and Analytical Technique for Regional Analysis. Papers in Regional Science, 6(1), 97–112. https://doi.org/10.1111/j.1435-5597.1960.tb01705.x
- Frenken, K., Van Oort, F., & Verburg, T. (2007). Related Variety, Unrelated Variety and Regional Economic Growth. Regional Studies, 41(5), 685–697. https://doi.org/10.1080/00343400601120296 (cited for the portfolio argument in the resilience dimension: in Dutch regions, unrelated variety was associated with lower unemployment growth; an association in another economy, not a Western Downs estimate)
- Moran, P. A. P. (1950). Notes on Continuous Stochastic Phenomena. Biometrika, 37(1/2), 17–23. https://pubmed.ncbi.nlm.nih.gov/15420245/ (background only; Moran’s I is not estimated).
- OECD (2017). Making Policy Evaluation Work: The Case of Regional Development Policy. OECD Science, Technology and Industry Policy Papers. https://doi.org/10.1787/c9bb055f-en (supports the distinction between monitoring indicators and counterfactual evaluation; no effect size is transferred).

These references motivate methods and distinctions; their empirical findings are not transferred to Western Downs as established facts.

## Español

### Datos y comparabilidad

La base estadística utiliza archivos originales ABS 2021: GCP (residencia), TSP (serie armonizada 2011/2016/2021) y WPP (lugar de trabajo). Los códigos LGA37310, LGA36910, LGA34860, LGA36630 y STE 3 se contrastaron con límites oficiales de 2021. Los comparadores son deliberados (servicios vecinos, agricultura/recursos y agricultura/energía), no controles estadísticamente emparejados. No se combinan geografías ASGS Edition 3 y 4. Wambo 2021 no equivale automáticamente a Dalby en Edition 4.

La superficie proviene de `AREASQKM21` (37.922,5007 km²); los documentos del Council citan 37.937 km². Se conserva cada definición. Las geometrías se proyectan a EPSG:3577 para muestreo y simplificación y a EPSG:4326 para web. Tolerancias: LGA 250 m, SA2 100 m y estados 3.500 m. Se reparan geometrías inválidas; no se calculan conteos a partir de límites simplificados. Las medianas SA2 se mantienen para áreas completas, no se promedian ni se presentan como medianas de pueblos.

### Indicadores

Crecimiento poblacional = 100 × (P_final/P_inicial − 1). El titular corresponde al cambio total 2011–2021, no crecimiento anual ni ERP actual. Dependencia demográfica = 100 × (P_0–14 + P_65+) / P_15–64, sumando grupos G01 de forma independiente. Edad laboral no equivale a fuerza laboral. Las tasas de participación y desempleo publicadas son los valores G43 calculados por ABS (un decimal), no recálculos; la fuerza laboral es ocupados más desocupados de 15+ años (G46) y el denominador excluye a quienes no declararon su condición laboral. (Corregido en la auditoría final: el texto anterior decía «toda la población de 15+ años».) Desempleo = desempleados / fuerza laboral. Son medidas censales, no estimaciones laborales actuales.

Se conservan unidades y universos de G02: ingresos y alquiler semanal; hipoteca mensual. La razón entre medianas de ingreso y alquiler no mide estrés habitacional. Los ajustes aleatorios pueden generar diferencias entre totales de tablas.

LQ_i = (e_i/Σe_i)/(E_i/ΣE_i), región frente a Queensland, misma base geográfica del empleo. Se usan 19 divisiones ANZSIC A–S clasificadas, excluyendo insuficientemente descritas/no declaradas en ambos denominadores. LQ mide especialización, no productividad. HHI = Σ(e_i/Σe_i)², escala 0–1, mínimo 1/19. Depende de la agregación y no es bienestar ni un índice de competencia empresarial.

Shift-share utiliza TSP T34 de residentes empleados, 2011–2021. Con g = E_1/E_0 − 1 y g_i = E_i1/E_i0 − 1: efecto estatal = e_i0 g; composición = e_i0(g_i−g); residuo = e_i1−e_i0(1+g_i). Los tres suman el cambio observado. La base estatal sectorial debe ser positiva. El residuo no demuestra causalidad ni ventaja competitiva.

### Puntos, documentos y límites

Los conteos de Mesh Blocks se vinculan por código de 11 dígitos; se verifica anidamiento mínimo del 99,9% en la LGA. Para cada conteo n se generan floor(n/20) puntos de peso 20 y un punto adicional con el remanente exacto. Semilla 37310, bloques ordenados por código, muestreo uniforme con rechazo dentro de cada polígono en Australian Albers. La uniformidad es un supuesto visual, especialmente restrictivo en bloques rurales grandes. Ningún punto identifica domicilio o persona. Los 688 bloques suman 33.818 personas, 25 menos que la LGA; no se fuerza conciliación de cifras censales ajustadas.

Los documentos se extraen por página con pypdf. Seis proyectos conservan estado, valor y localidad reportados en 2026, con coordenadas y empleos desconocidos (null). “Underway” no se convierte automáticamente en construcción. Los valores no representan gasto ejecutado. No se suma la cartera. Los pilares del Council son oficiales; las oportunidades son interpretaciones del autor y no compromisos del gobierno local.

No se presentan estimaciones locales de GRP, Moran’s I, estrés habitacional ni efectos causales. ERP 2025, conteos de empresas, proyecciones QGSO, SEIFA, SALM y alquileres RTA sí se publican desde las fases 3 y 5, cada uno con su universo y fecha (corregido en la auditoría final). Cuatro áreas SA2 no permiten una inferencia espacial robusta. Los datos ausentes no se convierten en cero ni se rellenan con años distintos. El registro de fuentes conserva licencias, URLs y SHA-256; las fechas de publicación desconocidas figuran como null. Las referencias académicas anteriores fundamentan métodos, no resultados locales. Ollama no es necesario para reproducir ni servir esta versión.

### SEIFA and indexed ERP (added Phase 3)

SEIFA 2021 Index of Relative Socio-economic Disadvantage (IRSD) is published for SA2s and LGAs; deciles rank areas nationally (and within the state). It describes areas, not individuals, and lower deciles indicate greater relative disadvantage. The ERP comparison with Queensland is indexed (2001 = 100) because absolute populations differ by two orders of magnitude; both series are ABS ERP at 30 June on consistent boundaries.

### Animated representations (added Phase 3)

Particles in the story are counting units, not people: map dots (up to 20 residents, located in their Mesh Block), age-table dots (≈20 people, rounded per age-sex group, no location) and job dots (≈10 workers by place of work, rounded per industry). Transitions between these universes are labelled resets. Bar, share and LQ morphs keep a single linear (shares) or logarithmic (LQ) scale per state; the waterfall's truncated axis is stated on screen.


## Forensic checkpoint — 4 December 2026

See [current forensic scope](FINAL_FORENSIC_AUDIT.md) and [housing reconciliation](HOUSING_DATA_RECONCILIATION.md). Earlier audit counts and sign-offs are historical, not proof of exhaustive current verification. Numeric occurrences and their current status are in FORENSIC_DATA_AUDIT.csv. Unknown original model/benchmark and source inconsistencies remain unresolved.
