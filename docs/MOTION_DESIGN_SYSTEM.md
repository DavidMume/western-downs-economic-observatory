# Motion design system (Phase 4)

There is one source of truth for timing, easing and interpolation: `src/motion/tokens.ts`. `src/styles.css` mirrors it as CSS custom properties for UI transitions. Nothing else in the codebase defines its own easing curves or durations.

## Principles

1. **Scroll is the clock.** Story visuals are a pure function of one number, the story position `pos` (step index + progress inside the step). There are no timers and no "play when visible" animations. Scrolling backwards retraces exactly the same frames, and stopping mid-transition freezes the visual where it is.
2. **Never hijack the scroll.** Native scrolling is never intercepted (no `preventDefault`, no scroll snapping, no `scrollTo` while reading). The only smoothing is a short exponential follower that turns wheel steps into continuous motion.
3. **Hold, then morph.** Each step's visual holds for `motion.scroll.hold` (50%) of the step while the reader reads the card. It then morphs into the next step's visual over the remaining 50% with `ease.inOut`. Text and data never move while they are being read.
4. **Text never overlaps text.** Label crossfades are sequential: the outgoing set fades out during the first half of a transition, and the incoming set fades in during the second half (`ta()` in ChartStage).
5. **Motion explains change.** The particles that move between scenes are the same statistical units (people → age groups → workers). When the unit changes, the change is labelled rather than animated as if it were the same quantity (see STORYTELLING.md).
6. **Reduced motion is a first-class mode.** It switches off smoothing (the visual jumps straight to the target), disables the camera's fly-through curvature, makes UI tweens resolve instantly, and sets CSS durations to about 0. All content and every final state remain identical.

## Tokens

| Token | Value | Used by |
|---|---|---|
| `ease.inOut` | cubic in-out ≡ `cubic-bezier(.65,0,.35,1)`, `--ease-in-out` | Scene morphs, camera, particle flights |
| `ease.out` | cubic out ≡ `cubic-bezier(.22,1,.36,1)`, `--ease-out` | Things arriving: bars growing, bubbles, numbers, legends, UI |
| `ease.in` | cubic in | Things leaving |
| `ease.smooth` | smoothstep | Cross-fades |
| `motion.scroll.smoothingMs` | 110 ms time constant, `k = 1 − e^(−dt/τ)` | Scroll follower (frame-rate independent: same feel at 60 and 120 Hz) |
| `motion.scroll.hold` | 0.5 | Share of each step spent on its settled visual |
| `motion.scroll.anchorDesktop` / `anchorCompact` | 0.6 / 0.9 of the viewport height | Line that defines a step's progress. On phones the stage occupies the top 55%, so the cards are read lower on the screen |
| `motion.stagger` | 0.07 of a step | Sequential reveal (investment bubbles by status) |
| `motion.duration.fast/base/slow` | 160 / 260 / 440 ms, `--dur-fast/base/slow` | Hover, press, legend and TOC transitions |
| `motion.duration.number` | 520 ms | `tweenNumber` (dashboard values) |
| `motion.camera.rho` | 1.25 | van Wijk–Nuij zoom-pan path (`d3.interpolateZoom`) between map keyframes |

Helpers: `clamp`, `seg(v, a, b)` (normalises v into [a, b], clamped), `lerp`, `reducedMotion()` (cached MediaQueryList), and `tweenNumber(from, to, onUpdate, ms)` (returns a cancel function).

## Architecture

```
scroll event ─► request rAF ─► tick(): position() from scrollY + cached step offsets   (no layout read)
                                     smoothed pos ─► listeners (MapStage.frame, ChartStage.draw, Story fades)
                                     setActive() only when the step index changes      (≈1 React commit per step)
```

- `src/story/scroll.ts`, the ScrollStoryController.
  - Step offsets are measured on mount, on ResizeObserver, on `resize` and on `fonts.ready`.
  - The rAF loop stops as soon as the follower reaches its target, so the page is idle when the reader stops (verified by e2e "animation loops stop").
- `src/story/MapStage.tsx`: one persistent MapLibre instance.
  - Camera keyframes are built in `refit()` and cached.
  - Each frame interpolates between keyframes along the zoom-pan path and calls `jumpTo` only when the camera actually changes.
  - Layer opacities and the wrapper opacity are written only when they change.
- `src/story/ChartStage.tsx`: one Canvas 2D stage.
  - It draws the 1,960 particles and every chart scene: the population layout, the age pyramid, jobs by industry, LQ, shift-share, SEIFA and investment.
  - Layouts are rebuilt only on resize.
  - A frame with the same `pos` and width is skipped.
- UI microinteractions are pure CSS: transitions on `transform`/`opacity`/`color` with the `--dur-*` and `--ease-*` tokens, plus `:active { transform: scale(.98) }` on buttons. `AnimatedValue` (Observatory) uses `tweenNumber`; its accessible text and final value are always the exact figure.

## Rules for new motion

- Animate only `transform` and `opacity` in CSS, and only canvas or MapLibre state in JS. Never animate layout properties.
- Never call `setState` from a scroll or rAF path; write to refs or to the canvas.
- Read the DOM (`getBoundingClientRect`, `clientWidth`, `matchMedia`) only on resize, never per frame.
- Every story visual must be a function of `pos` alone, so it stays reversible and deep-linkable.
- Use the tokens; a new curve or duration goes into `tokens.ts` first.
