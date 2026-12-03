# Housing data reconciliation — 4 December 2026

This is a partial source reconciliation, not a complete survey of available rentals.

| Measure | Statistical population and period | What it cannot establish |
|---|---|---|
| A$240/week | ABS Census 2021 G02 median weekly rent, Western Downs usual-resident rental households | A current asking price; a four-bedroom house median |
| A$470/week | RTA September quarter 2026, all newly bonded LGA dwellings, 244 new bonds | The rent of all existing tenants; available listings; vacancy |
| Asking rent | Current advertised offer for a specific dwelling | A contracted price, complete market census or vacancy denominator |
| Vacancy | Vacant rental properties / defined rental stock under a provider's method | A new-bond count or a count of portal listings |
| Housing affordability | Matched household resources and housing costs, with a justified threshold | A ratio of medians from different populations |

## Exact RTA cell reconciliation

Workbook: `data/raw/rta-bond-statistics.xlsx`; downloaded again in this audit and SHA-256 matched the registered copy. Suburb tables are suburb-level aggregates, not postcodes, town centres or the whole LGA. Excel row and column numbers are one-based in the accompanying [63-row register](HOUSING_RTA_RECONCILIATION.csv). Nine property categories were checked in each of seven geographies; 17 median cells are numeric. Nulls are preserved; no imputation or aggregation of medians.

| Geography | All dwellings A$/week (new bonds) | 3-bedroom house (new bonds) | 4-bedroom house (new bonds) |
|---|---|---|---|
| Dalby | 495 (92) | 520 (26) | 585 (28) |
| Chinchilla | 500 (86) | 500 (17) | 580 (28) |
| Miles | 430 (25) | unavailable (6 bonds) | unavailable (4 bonds) |
| Tara | unavailable (no published row/cell) | unavailable (no published row/cell) | unavailable (no published row/cell) |
| Jandowae | unavailable (no published row/cell) | unavailable (no published row/cell) | unavailable (no published row/cell) |
| Wandoan | 350 (18) | unavailable (5 bonds) | unavailable (2 bonds) |
| Western Downs (R) | 470 (244) | 480 (60) | 560 (65) |

A small or suppressed sample is not zero. Tara and Jandowae have no matching published suburb/type row in this workbook; that does not establish no rentals. Sample counts are new bonds lodged, not unique available homes. Other categories (apartments 1/2/3 bedrooms, houses 2 bedrooms and townhouses 2/3 bedrooms) remain available in the CSV/website selector, including suppressed cells.

## Current listing access

Observation date: 4 December 2026, Australia/Brisbane. Target localities: Dalby 4405, Chinchilla 4413, Miles 4415, Tara 4421, Jandowae 4410, Wandoan 4419. Postcodes here identify search destinations; postcode and suburb boundaries are not assumed equal.

Searches covered realestate.com.au and Domain. Direct browser pages for Dalby (realestate.com.au) and Chinchilla four-bedroom houses (Domain) returned blank content. No restrictions were bypassed. Search-engine excerpts had stale crawl dates and were excluded from a current-price sample.

**Fresh verified unique listings: 0 obtained, not 0 available.** No current weekly asking price, mean, median or market listing count is claimed. Dwelling/bedroom/price/duplicates cannot be populated without accessible listing records. This limitation prevents a numerical reconciliation to the user's observed advertised prices. It does not invalidate that observation.

Potential explanations for differences include reference period, new versus existing tenancies, dwelling and bedroom mix, geography, selection, suppression and transaction samples. Their relative contributions have not been identified. We have not proved that one factor explains the discrepancy.

## Vacancy, approvals and stock

The [RTA methodology](https://www.rta.qld.gov.au/forms-resources/rta-data-releases/median-rents-quarterly-data) describes new-bond quarterly rents. The Council strategy's below-0.1% REIQ baseline and above-2% target are historical policy statements; the underlying LGA REIQ observation and its reference quarter were not reproduced. The [REIQ September 2026 statewide release](https://www.reiq.com/resources/media-releases/healthy-vacancy-rates-kept-at-bay-says-reiq) is not substituted for a Western Downs LGA rate.

ABS annual nominal residential approval values are separately tracked; approvals are neither completed dwellings nor available rentals. Current habitable rental stock and a consistent vacancy denominator were not independently reconstructed. No current affordability or housing-stress estimate is inferred from these data.

## Correction and impact

The 240 and 470 figures were not numerical errors. Their application to a current family-house search would be a misleading comparison. The public bilingual selector and regenerated brief now distinguish the measures and expose exact comparable property segments and sample sizes. Current asking rents remain explicitly unverified.
