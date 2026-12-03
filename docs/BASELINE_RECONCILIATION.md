# Baseline reconciliation (strategy, January 2023 data → open data)

Produced by `scripts/process_strategy.py`; every strategy figure below is first checked against the PDF text (the script fails if a figure is missing from the cited page).

## Reproduced exactly

| Measure | Strategy | Open data | Definition that reproduces it |
|---|---|---|---|
| Participation | 59.6% vs Qld 61.6% | 59.6% / 61.6% | Census 2021 G46B: labour force ÷ **all** persons 15+ (incl. status not stated) |
| Post-school qualification | 42.2% vs Qld 53.5% | 42.2% / 53.5% | G49B persons with a non-school qualification at a *stated* level ÷ all persons 15+ (G46B) |
| Residential approvals | A$21.5m | A$21.5m (2021–22) | ABS BA by LGA, value of building jobs, total residential, all work types, 12 months to June 2022 |

## Close but not identical

| Measure | Strategy | Open data | Most likely reason (not confirmed) |
|---|---|---|---|
| ERP 2021 | 34,360 (+311 since 2016) | 34,351 (2016: 34,049) | 2016 anchor matches exactly; 2021 later revised by ABS |
| Businesses | 4,744 | 4,746 (June 2021, 2022 release) | Earlier CABEE release; each release revises earlier years |
| Labour force | 15,846 | 15,841 (G46B) | Census random perturbation differs between products |

## Different method — kept as separate series

| Measure | Strategy (NIEIR) | Census 2021 | Why |
|---|---|---|---|
| Local jobs | 20,980 | 16,464 (place of work) | NIEIR models jobs (incl. non-resident and under-enumerated workers); Census counts responses |
| Employed residents | 16,175 | 15,105 | Modelled vs counted |
| Construction jobs | 3,978 (19.0%) | 1,515 | as above; construction is most affected by project workforces |
| Manufacturing jobs | 1,619 (7.7%) | 718 | as above |
| Health care & social assistance | 1,358 | 1,380 | Close by coincidence of two different methods; not comparable |
| LQs | utilities 6.41, agriculture 4.28, mining 2.32, construction 2.04, manufacturing 1.13 | 3.51, 6.51, 2.86, 1.02, 0.76 (vs Queensland) | Provider and benchmark not stated; NIEIR job totals differ. The implied benchmark shares (share ÷ LQ) are recorded in strategy-tracker.json |

## Not reproducible with open data

GRP A$4.305bn (NIEIR, licensed; ABS publishes no LGA GRP); rental vacancy <0.1% (REIQ, not open by LGA); ADII 66.0 vs 71.0 (dashboard not machine-readable; method change in 2024); Regional Wellbeing Survey 76.9% vs 73.1% (no open LGA release found); youth unemployment 11.4% vs 9.3% (QGSO modelled series is revised monthly; the current vintage shows 11.6% in Nov 2020 and 7.1% in Oct 2022, so the baseline month cannot be identified).
