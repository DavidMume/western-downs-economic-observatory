// Motion design system: the single source of timing, easing and interpolation for the whole site.
// Scroll-driven scenes use progress (0..1) shaped by these curves; UI transitions use the durations below,
// mirrored as CSS custom properties in styles.css (--ease-*, --dur-*). See docs/MOTION_DESIGN_SYSTEM.md.

// One MediaQueryList, read per frame without re-querying (matchMedia() itself is not free).
const rm = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-reduced-motion: reduce)') : null
export const reducedMotion = () => !!rm?.matches

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const seg = (v: number, a: number, b: number) => clamp((v - a) / (b - a))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Easing curves (all map 0..1 → 0..1, monotonic, so reversing scroll retraces the same path). */
export const ease = {
  /** Scene morphs: symmetric, gentle start and settle. Equivalent to cubic-bezier(.65,0,.35,1). */
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  /** Elements arriving (labels, bars growing): fast start, soft landing. cubic-bezier(.22,1,.36,1). */
  out: (t: number) => 1 - (1 - t) ** 3,
  /** Elements leaving. */
  in: (t: number) => t * t * t,
  /** Hermite smoothstep for cross-fades. */
  smooth: (t: number) => t * t * (3 - 2 * t),
}

export const motion = {
  scroll: {
    /** Time constant (ms) of the exponential follower that smooths wheel steps; frame-rate independent. */
    smoothingMs: 110,
    /** A step's visual holds for this share of the step, then morphs into the next one over the remainder. */
    hold: 0.5,
    /** Anchor line (share of viewport height) that defines a step's progress. Phones read lower on screen. */
    anchorDesktop: 0.6, anchorCompact: 0.9,
  },
  /** Stagger between items revealed in sequence (share of step progress). */
  stagger: 0.07,
  /** UI durations in ms (hover, selection, legends, numbers). */
  duration: { fast: 160, base: 260, slow: 440, number: 520 },
  /** Camera: van Wijk–Nuij "fly" path curvature (d3.interpolateZoom rho). 0 = straight zoom/pan. */
  camera: { rho: 1.25 },
} as const

/** Tween a number for UI microinteractions; resolves instantly under reduced motion. Returns a cancel function. */
export function tweenNumber(from: number, to: number, onUpdate: (v: number) => void, ms: number = motion.duration.number) {
  if (reducedMotion() || from === to || !Number.isFinite(from)) { onUpdate(to); return () => {} }
  let raf = 0; const t0 = performance.now()
  const step = (now: number) => { const t = seg(now - t0, 0, ms); onUpdate(lerp(from, to, ease.out(t))); if (t < 1) raf = requestAnimationFrame(step) }
  raf = requestAnimationFrame(step)
  return () => cancelAnimationFrame(raf)
}
