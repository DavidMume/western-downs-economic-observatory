# GIS validation

| Check | Result |
|---|---|
| Source geometry | ABS ASGS Edition 3 (2021), GDA2020 (EPSG:7844) shapefiles for LGA, SA2, STE and Mesh Block; SHA-256 registered |
| LGA code | Western Downs = LGA 37310 (`LGA_CODE21`). The area `AREASQKM21` = 37,922.5007 km² matches the ABS ERP cube (37,922.5) |
| Validity | All published polygons are valid after `make_valid` (pytest `test_all_published_polygons_valid`) |
| Projections | Sampling and simplification in Australian Albers (EPSG:3577); web output in EPSG:4326. The GDA2020→GDA94-Albers→WGS84 datum difference is about 1–2 m, which is negligible at this display scale |
| Mesh Block selection | 688 blocks: representative point inside the LGA, and ≥ 99.9% of each block's area inside (asserted). LGAs are built from whole Mesh Blocks, so this is exact |
| Dot weights | 1,960 dots: 1,415 × 20 persons plus 545 exact remainders (1–19). The sum equals 33,818, and per-block sums equal the source `Person` exactly (pytest) |
| Containment | Every dot lies inside its own source block (pytest), and none lies outside the LGA outline |
| Reproducibility | Seed 37310 with blocks sorted by code. A clean-directory rerun gave identical SHA-256 hashes |
| Regional total | 33,818 (Mesh Block counts) versus 33,843 (DataPack G01): −25. These are separately processed ABS outputs, are not forced to reconcile, and the difference is disclosed on the map |
| SA2 | 4 SA2s (Chinchilla, Miles–Wandoan, Tara, Wambo) cover 99.7% of the LGA area. Tara is 93% inside; Jondaryan (4.5% overlap) is excluded. **Dalby has no separate 2021 SA2; it lies within Wambo.** The 4 SA2 populations sum to 33,821, which includes the part of Tara outside the LGA |
| Synthetic points | Labelled "synthetic locations … never individual homes" in both languages |

## Limitation: uninhabited land

Points are uniform within each block. 181 Primary Production blocks hold 9,681 residents, and their dots spread across farmland. Town blocks are small, so concentration remains accurate at regional scale. A dasymetric restriction (for example to address points or building footprints) was not applied: Geocoded National Address File (G-NAF) address points would be a suitable source, but integrating them is out of scope for this release. Legend and caveats make clear the dots are aggregate cartography.

## Density versus absolute counts

The dot map shows absolute counts; dot size encodes only the remainder weight. The SA2 choropleth shows rates and medians, not counts. Density (persons/km²) is published only as a single LGA figure, so no colour scale exaggerates differences in density.

## Phase 2 additions (December 2026)

- Basemap: OpenFreeMap vector tiles (OpenMapTiles schema, © OpenStreetMap contributors), custom muted style; ABS layers drawn above it. Town labels are OSM place points, not ABS geography.
- Dots now carry their Mesh Block `MB_CAT21`. Positions and weights are identical to the audited file, checked coordinate by coordinate. Residents by category: Residential 23,478 (69.4%), Primary Production 9,681 (28.6%), others 659 (1.9%), out of 33,818. This is a land-use category of the block, not an ABS urban/rural (Section of State) classification.
- Context layer `australia.geojson` is simplified to a 0.01° grid (about 1 km) and is used only for display. Statistical layers are unchanged (SHA-256 identical).
- Neighbour labels and SA2 value labels sit at polygon centroids of the official shapes.


## Forensic checkpoint — 4 December 2026

See [current forensic scope](FINAL_FORENSIC_AUDIT.md) and [housing reconciliation](HOUSING_DATA_RECONCILIATION.md). Earlier audit counts and sign-offs are historical, not proof of exhaustive current verification. Numeric occurrences and their current status are in FORENSIC_DATA_AUDIT.csv. Unknown original model/benchmark and source inconsistencies remain unresolved.

Fresh dot checks read every selected block count from the original ABS workbook and every dot weight. The Bunya Mountains marker lies outside the displayed LGA polygon; it is a cross-boundary destination, not an inside-LGA venue. See FORENSIC_GIS_CHECK.json.
