# Performance report (Phase 4)

**All numbers are lab measurements.** There is no field data (RUM / CrUX): the site has too little traffic for CrUX, and no analytics are installed (by design: privacy). Field LCP and INP are therefore **not measured** and are not claimed. Physical iPhones were not tested; "iPhone" below means Chrome emulating an iPhone 13 (390×844, DPR 3) with 4× CPU throttling.

## Method

`node e2e/perf-profile.mjs <url> <label>` (Playwright + Chrome) does the following:
1. Loads the page and wakes the map with one wheel tick.
2. Scrolls the whole story with wheel events at about 900 px/s (reading pace), then flings back up fast.
3. Records:
   - rAF frame intervals;
   - `longtask` entries;
   - `layout-shift` (CLS);
   - React commits (through the DevTools global hook);
   - CDP `Performance.getMetrics` deltas (layout and style counts, and script, layout and style time).

Raw results: `docs/perf-baseline.json` (Phase 3 code, commit bf01d24) and `docs/perf-after.json` (this phase). Long frames were attributed with the Long Animation Frames API (`scripts[].sourceCharPosition`) and a CDP CPU profile on an unminified build. Lighthouse 12.8.2 with the default simulated throttling.

## Results

| Metric | Desktop before | Desktop after | iPhone 4× before | iPhone 4× after |
|---|---|---|---|---|
| fps (rAF) | 63.1 | 59.9 | 60.7 | 59.9 |
| p95 / p99 frame time | 16.8 / 16.8 ms | 16.7 / 16.8 ms | 16.8 / **33.4** ms | 16.8 / **16.8** ms |
| Frames > 16.7 ms (+1 ms tolerance) | 0.2% | 0% | 3.4% | 0% |
| Long tasks while scrolling | 0 | 0 | 2 (longest 108 ms) | **0** |
| CLS | 0.007 | 0.001 | 0.06 | 0 |
| React commits while scrolling | 553 | 63 | 351 | 62 |
| Layouts while scrolling | 3,482 | 28 | 2,494 | 25 |
| Style recalculations | 7,267 | 3,666 | 5,401 | 2,293 |
| Style time | 2,492 ms | 424 ms | 5,298 ms | 338 ms |
| Layout time | 465 ms | 8 ms | 1,017 ms | 11 ms |
| Script time | 5,860 ms | 3,157 ms | 11,833 ms | 3,394 ms |

The "after" column is the last of four runs on the deployed preview with the final build (`docs/perf-after.json`). In all four, the iPhone 4× profile showed 0 long tasks, a p99 of 16.8 ms and ≤0.1% frames over budget. Script time varies about ±15% between runs. "fps" is capped by the display (60 Hz); the baseline's 63 comes from the timing jitter of extra rAF callbacks, not from more frames.

### Lighthouse (deployed preview `motion.…pages.dev`, simulated throttling)

| | Perf | A11y | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Mobile | 95 | 100 | 100 | 66* | 2.7 s | 10 ms | 0.039 |
| Desktop | 100 | 100 | 100 | 66* | 0.6 s | 0 ms | 0.001 |

| **Production, mobile** (commit 8b9cb4d) | **95** | **100** | **100** | **100** | 2.7 s | 10 ms | 0 |
| **Production, desktop** | **100** | **100** | **100** | **100** | 0.6 s | 0 ms | 0.001 |

\*The preview deployments send `x-robots-tag: noindex`; production does not, and it scores 100. Mobile LCP is the hero subtitle, which is client-rendered after the data JSON arrives; under simulated slow 4G it is 2.7 s, above the 2.5 s target. INP cannot be measured in the lab. TBT (10 ms) and the absence of long tasks are its lab proxies.

## Bottlenecks found and fixed

| Bottleneck (evidence) | Fix |
|---|---|
| React state per scroll frame, re-rendering the whole story (553 commits) | Story position lives in a ref with listeners; `setActive` fires only on step change. Header progress bar writes `transform` through a ref. `StepCard` memoised |
| Layout thrashing: `getBoundingClientRect` per step per frame, then CSS-variable writes (3,482 layouts) | Step offsets cached and re-measured only on resize, ResizeObserver or fonts.ready; no style writes per frame |
| `getContainer().clientWidth` read after a MapLibre write each frame | Width cached in `refit()` |
| `.reveal` IntersectionObserver animations restyling the page | Removed; sections are static, and motion is concentrated in the stage |
| Camera keyframes rebuilt every frame (`cams()`) | Built once per resize |
| `matchMedia('(prefers-reduced-motion)')` per frame | Cached MediaQueryList |
| `toLocaleString` per label per frame | Cached `Intl.NumberFormat` per language and precision (`numberFormat`) |
| Canvas `font`/`fillStyle` re-set per call | Last-value caching |
| Quality fallback rebuilding all layouts mid-scroll (77–133 ms) | Only the canvas backing store is resized, and it is deferred to `requestIdleCallback` |
| First visible frame of a chart scene rasterising new glyphs (CPU profile: `fillText` 110 ms at SEIFA → investment on 4× CPU) | Glyph warm-up: each chart scene is drawn once at 0.001 alpha during idle periods while the canvas is still hidden |
| Map appearing with blank tiles | Tiles for every keyframe camera are pre-fetched while the opening is on screen; the map fades in after warm-up (`.is-ready`); `maxTileCacheSize: 400`; `preconnect` to the tile host |
| CLS on mobile from late fonts and the stage | Stage height is fixed in CSS; fonts are self-hosted (@fontsource, `font-display: swap`) |

## Adaptive quality

ChartStage averages its frame cost. After 30 frames averaging more than 9 ms it halves the canvas resolution multiplier (DPR × 0.5) during idle time, once per session. Reduced motion removes smoothing and camera curvature. The map uses one instance, and a scene that does not show the map skips its frame (`vis < 0.001`).

## Bundle (production build)

| Chunk | Size | gzip | Loaded |
|---|---|---|---|
| index | 331 kB | 106 kB | Always |
| charts (d3) | 45 kB | 18 kB | Always (separate chunk for caching) |
| MapStage | 11 kB | 4 kB | On first interaction |
| maps (MapLibre) | 1,076 kB | 298 kB | On first interaction (scroll, pointer, key or touch), or immediately for deep links |

## Not achieved or not verified

- Mobile LCP 2.7 s in Lighthouse's simulation (target 2.5 s). Server-rendering the opening text would fix it; it is not done because the site is a static SPA. Recorded in CODEX_HANDOFF.md.
- Field data: none.
- 120 Hz displays: the follower is frame-rate independent by construction, but this was not measured on a 120 Hz device.
- Safari/WebKit was not profiled (Playwright runs use Chromium).
