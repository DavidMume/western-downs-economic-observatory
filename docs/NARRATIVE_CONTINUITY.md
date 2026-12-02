# Narrative continuity (Phase 6)

The goal is one economic story with a single visual thread, rather than a set of maps, charts and dashboards joined by scrolling. This document records what changed, why, and how each transition is built. Screenshots are in `docs/screenshots/phase6/`.

## The problem with chapter 08 (before)

Social geography (household income, unemployment and SEIFA by SA2) was chapter 08. It came after seven chapters of charts and opened with "Back to the map". The persistent map faded away at chapter 03 and only returned for this chapter, then disappeared again for investment. Its labels were tracked capitals with a heavy halo, unlike every other label on the page, so the chapter looked borrowed from another project (`before-social-geography-ch08.jpg`).

## New chapter order

| # | Chapter | Stage | Question it answers → question it leaves |
|---|---|---|---|
| 01 | Territory | Map | Where is Western Downs? → Where do its people live? |
| 02 | Settlement | Map (Mesh Block dots) | Where do people live? → How do living conditions differ between those places? |
| 03 | **Social geography** (moved from 08) | **Same map, same camera**: SA2 income → unemployment → SEIFA | How do places differ? → Who are the people? |
| 04 | People | Chart: the dots leave the map and become the age table | Who lives here? → How is the population changing? |
| 05 | Population change | One line chart: ERP → indexed vs Queensland → **outlook to 2046** | How has it changed and where does it point? → What do people do for work? |
| 06 | Employment | Job dots → clusters → ranked bars | What do people work in? → What is distinctive? |
| 07 | Specialisation | Shares vs Queensland → location quotient | What is distinctive? → How has the structure changed? |
| 08 | Economic growth | Shift-share → residual by industry → **opportunity matrix** | How did industries change? → What is being invested now? |
| 09 | Investment | Verified project pipeline | What is coming? → What constrains growth, and where are the opportunities? |
| 10 | Opportunities | Challenges (comparison strips) and propositions | Where could development focus? → How can it be measured? |
| 11 | Regional Development Intelligence | Framework, scorecard, logic model, alignment, data availability | How do the findings map to development dimensions? → Explore the data yourself |
| 12 | Observatory | Interactive tool | — |
| 13 | Methodology | Sources and methods | — |

The order follows the brief's suggested sequence. There is one deliberate deviation: **social geography comes before demography.** That keeps all five map scenes contiguous on one camera, so the map never disappears and returns, and there is a single map-to-chart hand-off. Narratively, "where people live → how places differ → who the people are" holds together, because the age table is the natural point at which the dots must leave the map (they have no location in that table).

## Deep links

All previous anchors still resolve:
- `#territory`, `#settlement`, `#social`, `#demography`, `#population`, `#economy`, `#specialisation`, `#change` and `#investment` are the first step of each chapter.
- `#opportunities`, `#observatory`, `#methodology` and `#top` are unchanged.
- `#intelligence` now points to chapter 11 (the section). `#development-intelligence` is its header.
- Legacy anchors from Phase 1–2 are covered by the existing e2e test.

## Transitions: what transforms into what

| From → to | Mechanism | Universes |
|---|---|---|
| Settlement dots → income map | Same camera; the land-use dots fade as the SA2 fill fades in; labels in the same type style | Mesh Block dots → SA2 Census 2021 (labelled in the card and legend) |
| Income → unemployment → SEIFA | Fill colour interpolates in place; the legend cross-fades | Three SA2 variables, each named in its card ("The measure changes") |
| SEIFA map → age table | The canvas particles re-emerge at the exact projected positions of the audited Mesh Block dots (same camera as chapter 02), in their land-use colours, then regroup as the age table | The reset is labelled on the canvas: "Dataset changed: these dots carry no location" |
| ERP → index → outlook | **One line, never redrawn.** It morphs to the index, returns to persons, then its axes stretch to 2046 (in sequence: values first, then scale), and the QGSO band grows from 2021 along the same geometry | ERP (ABS) and projections (QGSO 2025 edition) named in the subtitle; 2021 base = final ERP |
| Residual bars → opportunity matrix | **Each industry's bar becomes its bubble**, leaving from the end of the bar and travelling to its LQ position. This is exact: the matrix's vertical axis is the residual divided by 2011 employment | Both employed residents (Census TSP T34) |
| Matrix → investment | Cross-fade between bubble charts (different objects: industries vs projects) | Labelled titles |
| Story → summary → opportunities → framework → observatory | Each section's first sentence refers to the previous one. The framework lists, for each dimension, the story chapters where its evidence appeared, as links ("In the story: 03 Social geography") | — |

Every transformation is a pure function of the scroll position, so scrolling up retraces it exactly (MOTION_DESIGN_SYSTEM.md).

## Editorial bridges

Each chapter's first card now opens with one short clause linking it to the previous chapter, for example:
- "Place tells part of the story; age tells more."
- "People are one side of a regional economy; work is the other."
- "Size alone does not show what is distinctive."

Every bridge is a framing sentence, not a causal claim; the figures that follow are unchanged and audited. The texts exist in English and Spanish.

## Art direction alignment

- **Map labels:** sentence case, no letter spacing, slightly larger (previously the only uppercase text on the page).
- **Story header:** the framework section uses the same numbered header as every other chapter, and its lede states where its content comes from.
- **Data and claims:** colours, easing, durations and type sizes come from the existing tokens (MOTION_DESIGN_SYSTEM.md, `src/motion/tokens.ts`, CSS custom properties). No new colours, fonts or curves were introduced.

## Verification (2 December 2026)

| Check | Result |
|---|---|
| Visual walkthrough | All 28 steps settled and mid-transition at 1440 px and 390 px (112 captures), plus every section after the story. Fixed during review: band and line misaligned during the stretch; bar/bubble overlap replaced by the morph |
| Vitest / pytest / validate / recalculation | 14/14 · 16/16 · pass · 509/509 |
| Playwright | 29/29 (step indices updated to the new order) |
| Lab scroll profile (`docs/perf-phase6.json`) | Desktop and iPhone at 4× CPU: 0 long tasks, p99 16.8 ms, CLS ≤ 0.001 |
