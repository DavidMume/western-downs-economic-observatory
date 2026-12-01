# Phase 2 — editorial redesign (December 2026)

Scope: visual design, narrative structure, cartography, observatory UX, SEO and performance. **No statistic, formula or audited conclusion was changed.** The independent recalculation still gives 460/460 matches.

## Design system

| Token | Value | Use |
|---|---|---|
| Forest | `#173D35` | Structure, data marks, dark chapters |
| Deep green | `#102923` | Hero, observatory |
| Agricultural gold | `#C9A45C` | Accents on dark backgrounds |
| Gold (text) | `#75581F` | Kickers and labels on light backgrounds (≥ 5.4:1 contrast) |
| Sand / Paper / Ivory | `#E8DDCB` / `#F1ECE2` / `#F8F6F0` | Backgrounds, chapter tones |
| Terracotta | `#B76E51` (marks), `#8F4A33` (text) | Western Downs highlight, negative values, primary production |
| Slate / Charcoal | `#52616B` / `#202524` | Secondary data, footer |

- **Type.** Source Serif 4 (headlines, ledes, values; optical sizing) and Inter (text, data, navigation). Both are OFL and self-hosted via `@fontsource-variable`, which removes the Google Fonts request.
- **Shared tokens.** CSS custom properties are mirrored in `src/config/design.ts`, so D3 charts and MapLibre styles use the same values.

**Components** (`src/components/Editorial.tsx`, `src/charts/Charts.tsx`):

- header with a reading-progress bar and a contents menu (current chapter shown)
- chapter head (number, question, lede, anchor link)
- takeaways: finding, why it matters, expandable limitations
- `Figure`: title, note, chart, source label, accessible data table
- metric cards, pull quote, investment status lanes
- opportunity chain cards; strategy table
- brief call-to-action, share links (no third-party scripts), footer
- an error boundary so a WebGL failure cannot blank the article

## Narrative

Each chapter is built around: **question → context → evidence (chart or map) → finding (numbers injected from data) → why it matters → limitations**.

The sequence:

1. Hero
2. Five key findings
3. Atlas (Territory, Settlement, Local differences)
4. People
5. Work
6. Specialisation
7. Change
8. Investment
9. Constraints
10. Opportunities
11. Observatory (a separate dark "tool" band)
12. Methodology & sources, and About

## Cartography

- **Basemap.** A single sticky MapLibre atlas uses a custom, muted vector style on **OpenFreeMap** tiles (OpenMapTiles schema; free, no key, attribution retained). This replaces direct use of `tile.openstreetmap.org`, whose usage policy discourages application traffic.
- **Steps.** The camera and layers move through seven steps:
  1. Australia (states)
  2. Queensland (highlight)
  3. Western Downs (boundary, neighbouring councils labelled at polygon centroids)
  4. Towns (OSM place labels, bilingual `name:es` / `name:en`)
  5. Audited population dots
  6. Dots coloured by Mesh Block land-use category
  7. SA2 choropleth with class legend and values written on the map
- **Devices.** On phones and tablets (< 1000 px) the map fills the screen and cards rise from below. The map is non-interactive in the story, so scrolling is never trapped.
- **Not on the map.** Economic chapters use charts: industry data are not published below LGA in this release, and project sites are not verifiable.
- **Hero.** The hero is original cartography: the official boundary plus the 1,960 audited dots, drawn in SVG. There is no stock or generated photography, because no openly licensed photograph of the region was verified.

## Charts

| Finding | Before | After |
|---|---|---|
| Population | Census line 2011–2021 | ERP line 2001–2025 with Census rings (never joined), annotated period growth |
| Age | Count pyramid | Share pyramid with Queensland outline; bands from 85 upward merged (none dropped) |
| Resident vs workplace | Toggle bars | Dumbbell per industry |
| Specialisation | Bars | Log-scale lollipop around LQ = 1; HHI strip for the five regions |
| Shift-share | Selector with four numbers | Waterfall 2011 → 2021 with truncated-axis note; residual by industry |
| Comparisons | — | Small multiples (participation, unemployment, ERP change, income, rent) |
| Investment | Cards | Status lanes, with glyph and colour status and value bars; explicitly not summed |

## Performance (Lighthouse 12.8.2)

Measured on Cloudflare production, same URL before and after, default throttling.

| | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| Performance | 81 | 93 | 95 | 100 |
| Accessibility | 91 | 97 | 91 | 97 |
| Best practices | 100 | 100 | 100 | 100 |
| SEO | 91 | 100 | 91 | 100 |
| FCP / LCP | 3.3 s / 3.8 s | 2.0 s / 3.0 s | 0.6 s / 1.5 s | 0.5 s / 0.7 s |

Changes behind the numbers:

- MapLibre (1.08 MB, 298 KB gzip) loads only when the atlas approaches the viewport (`React.lazy` plus IntersectionObserver).
- The Australia context layer went from 1.5 MB to 153 KB.
- Fonts are self-hosted with `unicode-range` subsets.
- No render-blocking third-party CSS remains.

The remaining accessibility item (gold text on one observatory card) was fixed after the measurement.

## Verification

- Vitest 9, including **bilingual figure parity**: every number in the EN copy must appear identically in ES.
- Playwright 16 against local and production:
  - atlas steps
  - deep links into the atlas
  - contents menu
  - EN/ES persistence
  - observatory count scaling and unavailable periods
  - reduced motion
  - SEO tags
  - no overflow at 375/390/430/768/1024/1440/1920 px
  - brief and PDF
- Visual review of every chapter at 375, 768 and 1440 px. Screenshots: `docs/screenshots/before/` and `docs/screenshots/after/`.
