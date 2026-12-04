# Baseline reconciliation (strategy, January 2023 data → open data)

The tracker is produced by `scripts/process_strategy.py`; its text-presence assertions only check that strings appear on a page. The policy table on page 7 was separately inspected visually in the forensic review; underlying historical provider files remain unavailable for some baselines.

## Reproduced exactly

| Measure | Strategy | Open data | Definition that reproduces it |
|---|---|---|---|
| Participation | 59.6% vs Qld 61.6% | 59.6% / 61.6% | Census 2021 G46B: labour force ÷ **all** persons 15+ (incl. status not stated) |
| Post-school qualification | 42.2% vs Qld 53.5% | 42.2% / 53.5% | G49B persons with a non-school qualification at a *stated* level ÷ all persons 15+ (G46B) |
| Residential approvals | A$21.5m | A$21.5m (2021–22) | ABS BA by LGA, value of building jobs, total residential, all work types, 12 months to June 2022 |

## Close but not identical

| Measure | Strategy | Open data | Most likely reason (not confirmed) |
|---|---|---|---|
| ERP 2021 | 34,360 (+311 since 2016) | 34,351 (2016: 34,049) | 2016 anchor matches; original 2021 vintage not reproduced, so revision is not established as the cause |
| Businesses | 4,744 | 4,746 (June 2021, 2022 release) | Original Council extract not reproduced; a revision is possible but does not conclusively explain 4,744 versus 4,746 |
| Labour force | 15,846 | 15,841 (G46B) | Cause not established; do not attribute automatically to perturbation |

## Different method — kept as separate series

| Measure | Council snapshot (indicator-level source not itemised) | Census 2021 | Why |
|---|---|---|---|
| Local jobs | 20,980 | 16,464 (place of work) | Source snapshot cites ABS/NIEIR; original model and reconciliation are not reproduced |
| Employed residents | 16,175 | 15,105 | Modelled vs counted |
| Construction jobs | 3,978 (19.0%) | 1,515 | Different source values; relative influence of workforce coverage not established |
| Manufacturing jobs | 1,619 (7.7%) | 718 | as above |
| Health care & social assistance | 1,358 | 1,380 | Close by coincidence of two different methods; not comparable |
| LQs | utilities 6.41, agriculture 4.28, mining 2.32, construction 2.04, manufacturing 1.13 | 3.51, 6.51, 2.86, 1.02, 0.76 (vs Queensland) | Provider and benchmark not stated; Council snapshot job totals differ. The implied benchmark shares (share ÷ LQ) are recorded in strategy-tracker.json |

## Not reproducible with open data

GRP A$4.305bn (NIEIR, licensed; ABS publishes no LGA GRP); rental vacancy <0.1% (REIQ, not open by LGA); ADII 66.0 vs 71.0 (dashboard not machine-readable; method change in 2024); Regional Wellbeing Survey 76.9% vs 73.1% (no open LGA release found); youth unemployment 11.4% vs 9.3% (QGSO modelled series is revised monthly; in the current vintage 11.4% matches January 2021 (11.35%, 12-month average), but the strategy states no month and the 9.3% Queensland comparator cannot be matched to it, so the baseline month is not confirmed).

## Residential approvals: value versus dwellings (added 4 December 2026)

The approvals target is a nominal value of all residential work, including alterations. From the same ABS series (Building Approvals by LGA, latest boundary vintage for each month):

| Financial year | Total value (A$m) | New work (A$m) | Alterations and conversions (A$m) | Dwelling units approved |
|---|---:|---:|---:|---:|
| 2021–22 (baseline) | 21.5 | 14.5 | 7.0 | 43 |
| 2025–26 | 41.7 | 25.4 | 16.3 | 61 |

Value rose 94%; dwelling units rose 42%. The target can therefore be met with relatively few additional dwellings, and part of the rise is construction-cost inflation (not deflated here). Units are from `abs-ba-units-lga{2018..2026}-wd.csv` (measure 1, total work).
