# UX audit (Phase 4: premium UX, motion and performance)

The audit covers the Phase 3 site (commit bf01d24, the scroll-driven documentary) and was done with the skills listed below. It was checked against Vercel's Web Interface Guidelines, Vercel's React best practices, UI/UX Pro Max (UX and animation domains) and Anthropic's frontend-design guidance. Every problem below was observed in screenshots, profiles or code; nothing is hypothetical.

## Skills used (project scope, `.claude/skills/`, git-ignored)

| Skill | Version / source | Inspection |
|---|---|---|
| UI/UX Pro Max | 2.15.0 (nextlevelbuilder/ui-ux-pro-max-skill); plugin 2.6.2 also present | The scripts are a local CSV/BM25 search (`scripts/search.py`). No network access, no install hooks. Run with `python3` (not `-I`, which breaks its sibling imports) |
| Frontend Design | Plugin 1.1.1 (claude-plugins-official), byte-identical to anthropics/skills @ 6e83444 | Markdown only |
| Vercel React Best Practices | vercel-labs/agent-skills @ 5a37a63 | Markdown only |
| Vercel Web Design Guidelines | 1.1.0; `command.md` SHA-256 verified | Markdown; fetches the guideline list from GitHub at use |

The brief's `uipro init` CLI (`ui-ux-pro-max-cli`) was not installed: it only copies the same skill files, so it adds nothing over the inspected copy. No credentials were used or exposed.

## Findings and resolutions

| # | Area | Problem (before) | Severity | Resolution |
|---|---|---|---|---|
| 1 | Scroll performance | The whole story re-rendered through React state on every scroll frame (553 commits per pass) | High | Position kept in a ref with listeners; React updates only when the step changes (~62 commits) |
| 2 | Scroll performance | Layout thrashing: step rects read and CSS variables written every frame (3,482 layouts) | High | Cached offsets; no per-frame DOM reads or writes (27 layouts) |
| 3 | Mobile jank | p99 frame time 33 ms and 2 long tasks on a 4×-throttled phone | High | See PERFORMANCE_REPORT.md: p99 16.8 ms, 0 long tasks |
| 4 | Motion | Wheel steps produced stepped, jerky morphs; there was no smoothing | Medium | Frame-rate-independent exponential follower (τ 110 ms), off under reduced motion |
| 5 | Motion | Scenes started morphing as soon as a card appeared, so the visual changed while it was being read | Medium | Hold-then-morph: 50% hold, `ease.inOut` morph |
| 6 | Motion | Camera moves between map keyframes were linear pans and zooms (dizzy, tiles blank mid-flight) | Medium | van Wijk–Nuij zoom-pan path (ρ 1.25); tiles pre-fetched for every keyframe camera |
| 7 | Map | Basemap flashed in with missing tiles | Medium | Warm-up while the opening is on screen; fade in once ready |
| 8 | Charts | Old and new labels overlapped mid-transition (titles, axis ticks) | Medium | Sequential text crossfade (`ta()`): out over the first half, in over the second |
| 9 | Charts | All investment bubbles appeared at once | Low | Staggered reveal by status (`motion.stagger`) |
| 10 | Charts (mobile) | Age labels overlapped the pyramid's dots at 390 px | Medium | Gap widened on narrow screens |
| 11 | Charts (mobile) | The jobs title remained under the "ranked" title, and the Queensland tick collided with share labels | Medium | Jobs title fades when the bars arrive; labels step past the tick |
| 12 | i18n | Spanish legends used English thousands separators | Medium | All numbers through cached `Intl.NumberFormat` per language |
| 13 | Typography | Tracked all-caps eyebrow labels everywhere (template look; harder to read) | Low | Sentence case; no `text-transform: uppercase` left |
| 14 | Typography | Widows and ragged headings | Low | `text-wrap: balance` (headings), `pretty` (body) |
| 15 | Motion | `.reveal` fade-and-slide on every section (generic, and it restyled the page while scrolling) | Low | Removed; motion is concentrated in the stage |
| 16 | Legends | Legends mounted and unmounted (popping) | Low | Always mounted; crossfade with `.is-on` |
| 17 | Microinteractions | Buttons and cards had no press or selection feedback; dashboard numbers changed abruptly | Low | `:active` scale, token transitions, `AnimatedValue` tween with exact final text and `aria-label` |
| 18 | Forms | Dashboard selects had no programmatic label (`id`/`htmlFor`) | Medium (a11y) | Labelled `#obs-metric`, `#obs-year`, `#obs-region`, `#obs-compare` |
| 19 | Touch | 300 ms tap delay and double-tap zoom on controls | Low | `touch-action: manipulation` |
| 20 | Header | The progress bar re-rendered React on scroll | Low | `transform: scaleX` written through a ref |
| 21 | Loading | MapLibre (298 kB gzip) loaded on page load | Medium | Loaded on first interaction, or immediately for deep links; `preconnect` to tiles |
| 22 | Mobile | The compact stage could cover text cards | Medium | Stage at 55% height and z-index 2; the anchor line moves to 90% |
| 23 | Scroll | Browser scroll anchoring could jump while the stage resized | Low | `overflow-anchor: none` on the story |

## Kept on purpose

- No scroll snapping or scroll-jacking: native scrolling stays authoritative, including keyboard, find-in-page and anchors.
- The bilingual (EN/ES) text and every audited figure are unchanged: independent recalculation 470/470, and the claims inventory has 79 claims.
- Reduced motion gives the same content and final states with no interpolation.

## Remaining (not fixed in Phase 4)

- Mobile LCP of 2.7 s in Lighthouse's simulation: the opening text is client-rendered.
- Not tested on physical iPhones or in Safari/WebKit.
- Map tiles can still be briefly blank if the reader flings past the opening before warm-up finishes.
