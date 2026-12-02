# Codex handoff: Phase 4 (premium UX, motion and performance)

- Author of record: Juan Munoz.
- Implementation: Claude (Phase 4), starting from commit bf01d24.
- Reciprocal review by Codex: **pending**. Nothing in this phase has been reviewed by Codex yet.

## Commits and deployment

| Commit | Content |
|---|---|
| a972e40 | perf(story): motion token system and frame-budget scroll pipeline |
| 30ddd8d | style(ui): typography, microinteractions, accessible controls |
| 8b9cb4d | test(e2e): robustness tests and lab profiler (**deployed to production**) |
| next commit | docs: Phase 4 reports (documentation only; the build is unchanged) |

- Production: https://western-downs-economic-observatory.pages.dev, deployed from 8b9cb4d with `wrangler pages deploy --branch main` (deployment 360b28b2). Playwright passed 25/25 against production.
- Lighthouse on production: mobile 95/100/100/100, desktop 100/100/100/100.
- Preview used during the work: https://motion.western-downs-economic-observatory.pages.dev
- Portfolio screenshot updated in juan-david-portfolio (commit 7a3a78b; that file only).

## What changed

| Area | Files | Summary |
|---|---|---|
| Motion system | `src/motion/tokens.ts` (new), `src/styles.css` | Easing curves, durations, scroll constants and camera curvature in one module, mirrored as CSS variables. See MOTION_DESIGN_SYSTEM.md |
| Scroll controller | `src/story/scroll.ts` | Cached step offsets; exponential smoothing; React state only on step change; rAF stops when idle |
| Map stage | `src/story/MapStage.tsx` | Keyframes cached per resize; van Wijk–Nuij camera path; writes only on change; tile warm-up and fade-in; `maxTileCacheSize` 400 |
| Chart stage | `src/story/ChartStage.tsx` | Hold-then-morph; sequential label crossfades; Intl number formats; font, fill and frame caching; adaptive canvas resolution; idle glyph warm-up per scene; staggered investment reveal; mobile label fixes |
| Story / UI | `src/story/Story.tsx`, `src/components/Editorial.tsx`, `src/App.tsx`, `src/dashboard/Observatory.tsx`, `src/charts/Charts.tsx`, `index.html` | Map loads on first interaction; memoised step cards; legend crossfade; header progress through a ref; `.reveal` removed; labelled selects; `AnimatedValue`; `numberFormat`; tile preconnect |
| Tests and tooling | `e2e/site.spec.ts`, `e2e/perf-profile.mjs` (new), `e2e/story-capture.mjs` | 6 new robustness tests (25 total); lab profiler; capture script exits even when Chrome hangs closing WebGL |
| Docs | `docs/UX_AUDIT.md`, `MOTION_DESIGN_SYSTEM.md`, `PERFORMANCE_REPORT.md`, `VISUAL_REGRESSION.md`, this file; `perf-*.json`, `lighthouse-phase4-*.json`, `screenshots/phase4/` | Evidence |

No data, figure, source or claim changed: the independent recalculation still gives 470/470, `validate_data` passes, and the claims inventory has 79 rows. Spanish and English texts are untouched, apart from number formatting.

## Verification (2 December 2026)

| Check | Result |
|---|---|
| `npm install`, `npm run typecheck`, `npm run lint` | Pass |
| `npm test` (Vitest) | 14/14 |
| `.venv/bin/python -m pytest -q` | 12/12 |
| `npm run validate:data` | Pass |
| `.venv/bin/python scripts/audit_recalculate.py` | 470/470. Note: `npm run audit:recalculate` calls the system `python3`, which on this machine lacks `openpyxl`. Use the venv |
| `npm run build` | Pass (MapLibre chunk 1.08 MB, lazy) |
| Playwright | 25/25 local, 25/25 on the Cloudflare preview; timing-sensitive tests 30/30 with `--repeat-each=5` |
| Lab profile | See PERFORMANCE_REPORT.md (0 long tasks, p99 16.8 ms on a 4×-throttled iPhone profile) |
| Lighthouse (production) | Mobile 95/100/100/100 (LCP 2.7 s simulated, TBT 10 ms, CLS 0); desktop 100/100/100/100 |
| Playwright on production | 25/25 |

## Tests added (`describe('motion and robustness')`)

| Test | Covers |
|---|---|
| Resizing mid-story keeps the scene and re-renders the stage | Resize |
| Missing basemap tiles and dot file degrade gracefully | Missing assets |
| The map really paints, and differently per scene | Map rendering |
| Animation loops stop when scrolling stops (< 5 rAF calls/s when idle) | Animation cleanup |
| Reduced motion settles the visual state at once | Reduced motion |
| Mobile: compact stage stays above the text and scenes still transform | Mobile |

Existing tests already covered:
- forward and reverse scrolling (map → charts → map);
- rapid jumps through the whole story;
- keyboard paging;
- deep links, including legacy anchors;
- language switching in place;
- the TOC;
- overflow at several widths;
- metadata.

## Please audit

1. **`ChartStage.warmScenes`.** It draws every chart scene at 0.001 alpha during idle time to pre-rasterise glyphs. Check:
   - that it never paints visibly (it runs only while `pos < S.reset − 0.5`, and the canvas is hidden then);
   - that the `try/finally` reset of `ghost` covers every exit;
   - that it stops when the reader has already scrolled.
2. **Scroll follower edge cases.** Check `scroll.ts` when the document height changes while smoothing is in progress (ResizeObserver → remeasure), and when `pos` lands exactly on step boundaries (`Math.round(pos - 0.45)` decides the active step).
3. **Map warm-up.** It visits keyframe cameras with `jumpTo` while the opening is shown. Confirm it can never move the visible camera after the reader has scrolled (it is guarded by `pos < 0.6`, and the frame re-applies the camera).
4. **Adaptive quality.** The heuristic is a one-way, 30-frame average above 9 ms. A device that is briefly busy (tab restore) may drop to half resolution for the rest of the session. Decide whether this needs a recovery path.
5. **Accessibility of canvas content.** Each step card has a "Data behind this step" table. Verify that the tables are complete for the new transitions, and that labels like "D1 = most disadvantaged" read correctly in Spanish.
6. **Number formatting.** `numberFormat` caches `Intl.NumberFormat` per `(lang, digits)`. Check that the es-CO separators agree with the Spanish copy elsewhere.
7. **Mobile LCP 2.7 s (simulated).** Decide whether to pre-render the opening (static HTML for the hero) or accept it.
8. **Test flakiness.** `animation loops stop` and `reduced motion` depend on timing. They passed 30/30 locally; watch them on slower CI.

## Known limitations

- Lab measurements only; no field data; no physical iPhone; no Safari/WebKit profiling.
- Tiles may be blank for a moment after a very fast fling, before warm-up completes.
- `npm run audit:recalculate` depends on the system Python having `openpyxl`.
