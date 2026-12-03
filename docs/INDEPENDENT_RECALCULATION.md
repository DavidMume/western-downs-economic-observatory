# Independent recalculation

`scripts/audit_recalculate.py` re-derives a bounded set of published regional statistics from original ABS, DEWR, RTA and QGSO files. It deliberately does not import any pipeline module. It compares each value with `public/data/observatory.json` and writes the full comparison to `docs/independent_recalculation.csv`. It exits non-zero on any mismatch, and `tests/test_official_values.py` runs it whenever the raw archives are present.

```sh
.venv/bin/python scripts/audit_recalculate.py
# 509/509 match; 0 mismatches (current suite)
```

## Scope (5 regions × …)

- Census population, median age, household income, rent and mortgage (G01/G02)
- Dependency ratio from G01 age bands
- Participation and unemployment against ABS-published G43 (exact)
- TSP T01 population 2011/2016/2021 and decade growth
- 19 industries × resident (G54) and workplace (W09) counts
- 19 × 2 location quotients (tolerance 1e-9) and two HHIs
- Workplace total (W09 `Tot_P`)
- ERP identity (2025 = 2024 + change)

## Results before correction

On Codex's original output, 450 of 455 values matched. The 5 differences were:

1. **Maranoa unemployment**: 2.475% recomputed versus 2.4% ABS-published. This was a real defect: the site showed 2.5%. It is fixed by using G43.
2. **Dependency ratio** (4 regions, differences of 0.00002–0.03 points). Codex sums the 15–64 bands; the first audit script used total − (0–14) − (65+). Because the ABS perturbs each cell independently, these differ slightly. Codex's band-sum is internally consistent, so the audit adopted it. This was not a defect.

## Further independent checks

- **ANZSIC basis.** DataPack metadata confirms that T34 is "Industry of Employment by Sex" on the TSP place-of-usual-residence basis, so the shift-share uses a consistent resident series. W09 counts employed persons by place of work.
- **Shift-share identity.** state + mix + residual equals the observed change for all 95 region–industry rows. The Western Downs totals are +2,436, −253, −1,932 and +251.
- **Queensland self-LQ.** Every Queensland LQ equals 1 (existing test).
- **Mesh Block dots.** `build_dots.py` was re-run in a clean scratch directory with only its inputs. The GeoJSON, summary and CSV SHA-256 hashes were identical to the published files.
- **ERP.** 35,452 appears in both the DS0002 and DS0004 cubes, and the change and components were cross-checked against them.


## Forensic checkpoint — 4 December 2026

See [current forensic scope](FINAL_FORENSIC_AUDIT.md) and [housing reconciliation](HOUSING_DATA_RECONCILIATION.md). Earlier audit counts and sign-offs are historical, not proof of exhaustive current verification. Numeric occurrences and their current status are in FORENSIC_DATA_AUDIT.csv. Unknown original model/benchmark and source inconsistencies remain unresolved.
