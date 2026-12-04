# Final verification summary — 4 December 2026

**Scope:** Claude's reciprocal review of the Codex forensic checkpoint, plus independent re-derivation of the headline findings. Details are in CLAUDE_FINAL_RECIPROCAL_REVIEW.md. Codex's inventory and its limits are in FINAL_FORENSIC_AUDIT.md.

## Production

| Item | Value |
|---|---|
| Code deployed | `3712c1c` (docs-only `23baebe` and this file follow) |
| Cloudflare Pages deployment | `4c564421` → https://western-downs-economic-observatory.pages.dev/ |
| `/data/observatory.json` | SHA-256 prefix `86d72eb131cc9ae6`, production = local |
| Brief PDF (10 pages) | `6a305c1fcc801692`, production = local |
| `/brief` HTML | `a8407c0eada45eb1`, production = local |

## Checks run and observed

| Check | Result |
|---|---|
| TypeScript, ESLint | Pass |
| Vitest | 20/20 |
| pytest | 25/25 (1 new: approvals value paired with new work and dwelling units) |
| `validate_data.py` | PASS |
| `audit_recalculate.py` | 509/509 |
| `claim_semantic_review.py` | 100/100 historical claims |
| Playwright, local | 37/37 (including axe WCAG 2.1 AA EN/ES/brief, keyboard, 1,600 filter combinations) |
| Playwright, production | 35/35 (site, accessibility, housing; the exhaustive filter spec was run locally only) |
| Independent raw re-derivation | 11 headline values matched (participation, unemployment, approvals by FY, CABEE 2025, youth rate, ERP, LQ, shift-share, CAGR and gap, business density, event defaults) |

## Corrections published

1. Approvals target: the value is now read alongside dwelling units (43 → 61) and new work versus alterations (EN/ES, brief, findings, reconciliation).
2. Youth baseline note: corrected a false statement (11.4% does appear in the current vintage, as January 2021).
3. Opportunity B: the one-year migration evidence was replaced, and the Spanish causal claim was aligned with the English.
4. Brief: the QGSO medium projection (~0.3% a year) is shown beside the 2% population target.

## Coverage, stated honestly

- **Verified:** the headline findings in the brief's executive summary and the tracker's comparable targets, re-derived from raw files.
- **Not verified in this pass:** every tooltip, canvas label and paragraph in both languages; GIS reconstruction beyond Codex's check; licensed and closed sources (NIEIR, REIQ, ADII, Regional Wellbeing Survey, TRA LGA, Deloitte); real screen reader, Safari and devices.
- This is not a certification that every published number is verified.
