# Claude final reciprocal review: Codex forensic checkpoint (9e2951a..f348a97)

**Date:** 4 December 2026 (AEST)
**Reviewer:** Claude
**Reviewed by Claude:** Codex commits `5c97b3c`, `a7b0648` and `f348a97`.
**Status:** PARTIAL. This is a targeted reciprocal review of the published findings that matter most. It is not a certification of every number in the publication.

## 1. State recovered

| Item | Evidence |
|---|---|
| Codex session | `.agent-coordination/ACTIVE_SESSION.md` marked closed; worklog entry 2026-12-04 "forensic checkpoint and publication (PARTIAL)" |
| Production before this review | Code `a7b0648`, Cloudflare deployment `16266583`. `/data/observatory.json` SHA-256 in production = local `a6ea5eed…` (re-checked by Claude) |
| Prior audits | Not assumed valid. Headline values were re-derived from `data/raw` with a separate script, without the pipeline code (§3) |

## 2. Review of Codex's corrections

| Codex correction | Claude verdict | Evidence |
|---|---|---|
| Business sizes: official ABS margins replace sums over industries (73 values) | **Confirmed** | CABEE 8165DC10 (2025 release) Tables 1–3, WD rows: 3,619 / 1,107 / 382 / 107 / 0 = 5,215 (2025); 2023 has 3 businesses with 200+ employees. Read directly from the workbook |
| Rent: Census A$240, RTA new bonds and asking rents kept as separate universes | **Confirmed, economically correct** | Census = stock of all rental payments in Aug 2021; RTA = flow of new contracts; asking rents = selected listings. No listings sample is asserted |
| Cause of the LQ discrepancy left "not established" | **Confirmed** | The strategy (p. 3) cites ABS and NIEIR jointly for the snapshot; the provider of each indicator is not itemised |
| Tourism p. 3 vs p. 7 conflicts (mix reversal, "TRA 2001", targets summing to 97%) | **Confirmed** by reading pp. 3 and 7 | Recorded as source inconsistencies, not corrected by us |
| Simulator: additionality applied once; no net benefit, GRP or ROI | **Confirmed** | `eventSpend()` is purely multiplicative; the default of A$450,000 retained reproduced by hand |
| Bunya Mountains marker outside the LGA polygon | **Confirmed in substance** | Shown as a nearby destination, not an LGA venue |

No Codex correction was found to be wrong.

## 3. Independent re-derivation from raw files

Script: a scratch Python script outside the pipeline (pandas, openpyxl, csv) reading `data/raw` directly.

| Published value | Re-derived | Result |
|---|---|---|
| Participation 59.6% = 15,841 / 26,596 | 59.56% (G46B P_Tot_LF_Tot / P_Tot_Tot) | Match |
| Unemployment 4.6% = 733 / 15,841 | 4.63% | Match |
| Residential approvals by FY 2018–19 … 2025–26 (16.0, 11.6, 30.2, **21.5**, 31.9, 31.0, 40.8, **41.7**) | Identical, 12 months each | Match |
| CABEE June 2025 = 5,215 (3,619 non-employing) | 5,215 / 3,619 | Match |
| Youth unemployment DDM, Oct 2026 = 7.9% | 7.94% | Match |
| ERP 2024 / 2025 = 35,237 / 35,452 | Same row in 32180DS0002 | Match |
| Shift-share for agriculture: +473 / −126 / −305 = +42 | Hand calculation from 2011 base 2,738, Qld total 17.27%, Qld agriculture 12.67%, WD agriculture 1.53% | Match |
| LQ for agriculture: 6.51 | 17.51% / 2.69% | Match |
| ERP CAGR 2021–25: 0.79%; gap of −1,740 to the 2% path | (35,452 / 34,351)^¼ − 1 = 0.79%; 34,360 × 1.02⁴ − 35,452 = 1,740 | Match. The path uses the official baseline (34,360); with 34,351 the gap is −1,731. Conclusion unchanged |
| Business density 147.1 vs 92.4; employing share 30.6% vs 38.0% | 5,215 / 35,452; 524,024 / 5,669,764; (5,215 − 3,619) / 5,215 | Match |
| Event defaults: A$1.5m / A$750k / A$450k | 10,000 × 0.5 × 2 × 150; × 0.5; × 0.6 | Match |

The automated suites were also re-run: `audit_recalculate` 509/509, `validate_data` PASS, pytest, Vitest. See FINAL_VERIFICATION_SUMMARY.md.

## 4. Material issues found by Claude and corrected

| # | Original statement | Problem | Evidence | Correction | Economic significance | Status |
|---|---|---|---|---|---|---|
| R39 | Story step "A target already crossed": approvals A$41.7m > A$40m, with a note only on inflation | Incomplete interpretation. The target is the nominal value of all residential work, including alterations, so value can double without new housing | ABS BA by LGA: dwelling units 43 (2021–22) → 61 (2025–26), +42%; new-work value A$14.5m → A$25.4m; alterations A$7.0m → A$16.3m; total +94% | Title changed to "A nominal target crossed". Text and table now show units, new work and alterations (EN/ES). Brief executive summary, ECONOMIC_FINDINGS and BASELINE_RECONCILIATION updated. New source files `abs-ba-units-lga{2018..2026}-wd.csv` (checksummed); pytest added | **High**: the only "met" target says little about housing supply, which is the Council's named constraint | CORRECTED, VERIFIED |
| R40 | Opportunity B evidence: "net internal migration was negative in 2024–25". The ES mechanism read "Sin vivienda, los empleadores no pueden contratar localmente…" | The brief (§3) itself says one preliminary year is not a trend. The ES mechanism asserted causation where the EN text was conditional | Brief §3; translations.ts EN/ES | Evidence replaced with RTA new-bond rent +11.9% (dwelling-mix caveat) and 61 dwellings approved. ES mechanism aligned with EN. "Further investigation" now lists vacancy, completions, non-resident share and employer data | Medium: removes an unsupported inference from a recommendation | CORRECTED |
| R41 | Tracker youth note: "the 11.4% baseline cannot be found in the current vintage" | Factually wrong | QGSO CSV, current vintage: Darling Downs – Maranoa, Jan 2021 = 11.35% (rounds to 11.4%) | Note states the match, and that the month is unstated and the 9.3% Queensland comparator cannot be matched, so the series still cannot be compared. Status unchanged (EN/ES, BASELINE_RECONCILIATION, CLAIM_AUDIT C113 note) | Low–medium: the verdict stands, but the reason given was false | CORRECTED |
| — | Brief executive summary: ERP compared only with the 2% target | Missing context an EDO would want | QGSO 2025 edition, medium: 34,351 (2021) → 36,909 (2046) = 0.29% a year | Added "the QGSO medium projection implies about 0.3% a year to 2046" (C116) | Shows how ambitious the 2% target is relative to the State's own projection | ADDED, VERIFIED |

## 5. Conclusions reviewed and retained

These are defensible to an Australian regional economist as currently worded:
- Separate LQ universes (workplace and resident), with an explicit statement that an LQ is not productivity.
- HHI 0.085 vs 0.080: "specialised but not dominated".
- The shift-share residual is called descriptive; the hypotheses are labelled as hypotheses.
- Projects are not summed, and approved ≠ built.
- Jobs minus employed residents is explicitly not vacancies.
- Census, RTA and asking rents are kept separate.
- No composite target score.
- Council-reported "already met" claims are quoted but not endorsed.
- The simulator separates gross, additional and retained spending, and uses no multipliers.

One residual wording issue is noted but left unchanged. `translations.ts` "why" for jobs vs residents ("part of the region's output is produced by people who live elsewhere") is a general conditional statement, qualified by the next sentence. It would read better if it were explicitly conditional on commuting being the explanation.

## 6. Not audited in this review (honest scope)

- Every tooltip, every animated canvas label and every Spanish sentence were **not** re-read line by line. Codex's inventory (45,657 numeric occurrences, of which 2,190 have linked evidence) still applies.
- The GIS construction (688 Mesh Blocks, 1,960 dots) was not re-run beyond Codex's check.
- Licensed or closed providers (NIEIR, REIQ, ADII, Regional Wellbeing Survey, TRA LGA profile, Deloitte) remain unreproduced.
- The "four strategic industries" wording: the strategy text names three sectors (agribusiness, energy, manufacturing), and tourism has its own strategy. No official four-item list was verified.
- Real screen reader, Safari and physical devices were not tested.
