import { useEffect, useRef, useState, type RefObject } from 'react'
import { STEPS } from './scenes'
import { clamp, ease, lerp, motion, reducedMotion, seg } from '../motion/tokens'

export { clamp, lerp, seg }

/** Where the story is between two steps: step i's visual holds for `motion.scroll.hold` of the step, then morphs into j. */
export function blend(pos: number) {
  const n = STEPS.length, i = clamp(Math.floor(pos), 0, n - 1), f = clamp(pos - i), j = Math.min(i + 1, n - 1)
  const t = j === i ? 0 : ease.inOut(seg(f, motion.scroll.hold, 1))
  /** Visibility weight of a step (1 while it is the current visual, cross-fading during the transition). */
  const w = (k: number) => (k === i ? 1 - t : 0) + (k === j && j !== i ? t : 0)
  return { i, j, t, f, w }
}
export type Blend = ReturnType<typeof blend>

export type Story = { pos: number; target: number; listeners: Set<(pos: number) => void> }

/**
 * ScrollStoryController. Native scrolling is never intercepted. Step offsets are measured once (and again on
 * resize, font load or content size change), so a scroll frame does no layout reads and no style writes:
 * the position is computed from scrollY alone, smoothed by a frame-rate-independent exponential follower,
 * and pushed to subscribers. React state changes only when the active step changes.
 */
export function useScrollStory(root: RefObject<HTMLElement | null>, ready: boolean) {
  const story = useRef<Story>({ pos: 0, target: 0, listeners: new Set() })
  const [active, setActive] = useState(0)
  useEffect(() => {
    const el = root.current
    if (!ready || !el) return
    const s = story.current
    let tops: number[] = [], heights: number[] = [], anchor = 0, raf = 0, last = -1, prev = 0, first = true
    const measure = () => {
      const steps = el.querySelectorAll<HTMLElement>('[data-step]')
      tops = []; heights = []
      steps.forEach(st => { const r = st.getBoundingClientRect(); tops.push(r.top + scrollY); heights.push(Math.max(1, r.height)) })
      anchor = innerHeight * (innerWidth < 1000 ? motion.scroll.anchorCompact : motion.scroll.anchorDesktop)
    }
    const position = () => {
      const y = scrollY + anchor
      let k = 0; while (k + 1 < tops.length && tops[k + 1] <= y) k++
      return !tops.length || y < tops[0] ? 0 : k + clamp((y - tops[k]) / heights[k])
    }
    const tick = (now: number) => {
      raf = 0
      s.target = position()
      const dt = first ? 1e9 : Math.min(100, now - prev); prev = now
      const k = first || reducedMotion() ? 1 : 1 - Math.exp(-dt / motion.scroll.smoothingMs)
      s.pos = Math.abs(s.target - s.pos) < 0.0005 ? s.target : lerp(s.pos, s.target, k); first = false
      s.listeners.forEach(fn => fn(s.pos))
      const step = clamp(Math.round(s.pos - 0.45), 0, STEPS.length - 1)
      if (step !== last) { last = step; setActive(step) }
      if (s.pos !== s.target) raf = requestAnimationFrame(tick)
    }
    const request = () => { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(tick) } }
    const remeasure = () => { measure(); request() }
    measure()
    const ro = new ResizeObserver(remeasure); ro.observe(el)
    addEventListener('scroll', request, { passive: true }); addEventListener('resize', remeasure)
    document.fonts?.ready.then(remeasure)
    request()
    return () => { ro.disconnect(); removeEventListener('scroll', request); removeEventListener('resize', remeasure); cancelAnimationFrame(raf) }
  }, [ready, root])
  return { story, active }
}
