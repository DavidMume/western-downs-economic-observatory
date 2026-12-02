# Phase 3 — continuous scroll-driven storytelling (December 2026)

The narrative is a single continuous documentary: one sticky visual stage, 24 scroll steps, and visuals that transform with the reader's scroll position, not with time. Every statistic is the audited one: independent recalculation gives 470/470 (the original 460 plus 10 new SEIFA and ERP checks).

## Architecture (`src/story/`)

| Piece | File | Role |
|---|---|---|
| ScrollStoryController | `scroll.ts` (`useScrollStory`) | Converts native scrolling into one continuous **story position** (step index + progress). It uses `requestAnimationFrame` with light exponential smoothing for fast scrolls (off under `prefers-reduced-motion`). It never hijacks scrolling and publishes CSS variables `--story-pos` and `--open`. |
| Scene configuration | `scenes.ts` | 24 steps, each with a key, a stage (`map` or `chart`), a chapter, and the anchor id of the chapter's first step. `stageBox()` gives the drawing region per device. |
| Blend | `scroll.ts` (`blend`) | The visual of step *i* holds for the first 55% of the step, then morphs into step *i+1*. Every property is a pure function of position, so **scrolling up reverses everything** (unit-tested). |
| MapStage | `MapStage.tsx` | **One persistent MapLibre instance.** Camera and every layer opacity are interpolated per frame from a per-step table: Australia → Queensland → Brisbane → LGA boundary and neighbours → towns, roads and rail → dots emerging → land use → SA2 income → unemployment → SEIFA. It is loaded on the reader's first interaction. |
| ChartStage | `ChartStage.tsx` | One Canvas 2D layer with 1,960 particles plus chart primitives. Particle layouts are computed per scene and interpolated. |
| StoryNavigation | `components/Editorial.tsx` | Contents menu and reading progress. The active chapter comes from `data-chapter` on every step and section. |
| Story | `Story.tsx` | Sticky stage, overlay legends, step cards, and a text data table for each canvas scene. |

**Libraries.** No new animation library was needed. Scrollama was **removed**; the controller replaces it. GSAP, Deck.gl and Motion were considered and rejected: interpolating a pure function of scroll needs only `requestAnimationFrame`, D3 helpers and MapLibre's `jumpTo`.

## Scenes and their integrity rules

| # | Scene | Transformation | Integrity safeguard |
|---|---|---|---|
| 0 | Opening | Title fades as a deep-green tint lifts off Australia | — |
| 1–4 | Territory | Camera interpolated continent → state → SE Queensland → LGA; Brisbane, neighbours, towns, roads and rail appear | Official ABS boundary; labels from OpenStreetMap |
| 5–6 | Settlement | 1,960 audited dots emerge in a fixed pseudo-random order, then recolour by land-use category | Exact Mesh Block counts; "never homes" stated |
| 7 | Dataset reset | Dots leave their map positions for a neutral grid labelled "Dataset changed: these dots carry no location". The age table needs 1,693 dots, so the extra map dots fade out | Mesh Block dots never carry age or sex |
| 8–9 | People | Grid → population pyramid (G04, about 20 people per dot, rounded per age-sex group) → recoloured by 0–14 / 15–64 / 65+ over the Queensland structure scaled to the same total | Group counts from G01; dependency ratio 62.7 vs 55.5 |
| 10–11 | Population change | Particles dissolve into the ERP line, which draws progressively with Census rings, then rescales to an index (2001 = 100) and adds Queensland | ERP and Census counts never joined; indexing avoids misleading absolute comparisons |
| 12–14 | Employment | **New universe:** jobs by place of work (about 10 per dot) → 19 industry clusters → ranked dot rows | 15,604 jobs in the divisions; 860 inadequately described, not stated or lost to adjustment are excluded |
| 15–16 | Specialisation | Dot rows → share bars with Queensland ticks → rows reorder and the axis morphs to a log-scale LQ lollipop with an LQ = 1 line | "Not productivity" stated; formula in methodology |
| 17–18 | Economic growth | Waterfall built component by component (2011 → state → mix → residual → 2021); residual by industry | Reconciliation shown; axis truncation stated; "describes, does not explain" |
| 19–21 | Social geography | Back to the map: SA2 income → unemployment → SEIFA IRSD decile, with a "the measure changes" heading at each switch | Whole-SA2 values; area scores do not describe individuals |
| 22–23 | Investment | Bubbles (area ∝ reported value) by status → regrouped by reported locality | Not summed; no coordinates; jobs not reported |

After the story come the evidence summary, opportunities and constraints (with Evidence → Mechanism → Opportunity → Risk → Investigate chains), a threshold into the **observatory** (unchanged functionality, directly addressable at `#observatory`), and methodology.

## Devices, accessibility, motion

- **Desktop:** cards on the left, visual on the right; the map is padded around the cards.
- **Phones and tablets (< 1000 px):** a compact sticky stage takes the top 55% and sits above the text layer. Cards rise through the lower 45% and slide under the stage, so text never covers a visual. The scroll anchor moves to 90% of the viewport.
- **Accessibility:**
  - Native scrolling and keyboard paging work.
  - Every canvas scene has a text equivalent (step text plus a "Data behind this step" table).
  - Legends are HTML, and contrast meets WCAG AA (Lighthouse accessibility 100).
- **Reduced motion:** smoothing is disabled; visuals still follow the scroll position, with no autonomous animation.
- **Language switch:** keeps the scroll position (tested) and re-labels the map and canvas without rebuilding the map.

## Performance (Lighthouse 12.8.2, Cloudflare)

| | Phase 2 production | Phase 3 (before deferring the map) | Phase 3 final |
|---|---|---|---|
| Mobile performance | 93 | 68 (TBT 1,210 ms) | **95** (TBT 10 ms, 473 KB initial) |
| Mobile accessibility | 97 | 100 | **100** |
| Desktop performance | 100 | 99 | 99–100 |

The fix that took mobile from 68 to 95 was loading MapLibre (1.08 MB, 298 KB gzip) on the first scroll, tap or key press instead of at first paint.

## Verification

- Vitest 14: blend weights sum to 1 and are pure; legacy anchors kept; particle budgets fit within the 1,960 audited dots; EN/ES figure parity across all 24 steps.
- Playwright 19, run locally and on the preview deployment:
  - forward map → chart → map transitions;
  - reverse scrolling restores the map;
  - fast jumps settle in a consistent state;
  - keyboard paging;
  - the language switch keeps the scroll position;
  - deep links, including legacy anchors;
  - overflow checks at 7 widths;
  - SEO tags;
  - the brief and PDF.
- Visual review of all 24 steps and their mid-transition frames at 1440 and 390 px. Screenshots are in `docs/screenshots/phase3/`; the screen recording is `docs/media/story-scroll.webm`.
