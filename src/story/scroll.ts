import { useEffect, useRef, useState, type RefObject } from 'react'
import { STEPS } from './scenes'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const seg = (v: number, a: number, b: number) => clamp((v - a) / (b - a))
export const ease = (t: number) => t * t * (3 - 2 * t)
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Where the story is between two steps: the visual of step i holds until 55% of the step, then morphs into step j. */
export function blend(pos: number) {
  const n = STEPS.length, i = clamp(Math.floor(pos), 0, n - 1), f = clamp(pos - i), j = Math.min(i + 1, n - 1)
  const t = j === i ? 0 : ease(seg(f, 0.55, 1))
  /** Visibility weight of a step (1 while it is the current visual, cross-fading during the transition). */
  const w = (k: number) => (k === i ? 1 - t : 0) + (k === j && j !== i ? t : 0)
  return { i, j, t, f, w }
}
export type Blend = ReturnType<typeof blend>

export type Story = { pos: number; target: number; listeners: Set<(pos: number) => void> }

/**
 * ScrollStoryController: converts native scrolling into one continuous story position
 * (step index + progress within the step). Nothing hijacks scrolling; visuals are pure functions
 * of this position, so scrolling up reverses every transition. A light exponential smoothing
 * keeps fast scrolls fluid; it is disabled under prefers-reduced-motion.
 */
export function useScrollStory(root: RefObject<HTMLElement | null>, ready: boolean) {
  const story = useRef<Story>({ pos: 0, target: 0, listeners: new Set() })
  const [active, setActive] = useState(0)
  useEffect(() => {
    if (!ready || !root.current) return
    const s = story.current, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, first = true, last = -1
    const measure = () => {
      const steps = root.current!.querySelectorAll<HTMLElement>('[data-step]'), anchor = innerHeight * (innerWidth < 1000 ? 0.9 : 0.6) // phones: visual changes as each card enters
      let pos = 0
      steps.forEach((el, k) => { const r = el.getBoundingClientRect(); if (r.top <= anchor) pos = k + clamp((anchor - r.top) / Math.max(1, r.height)) })
      return pos
    }
    const tick = () => {
      raf = 0
      s.target = measure()
      const k = first || reduced ? 1 : 0.16
      s.pos = Math.abs(s.target - s.pos) < 0.001 ? s.target : lerp(s.pos, s.target, k); first = false
      s.listeners.forEach(fn => fn(s.pos))
      root.current?.style.setProperty('--story-pos', s.pos.toFixed(4))
      root.current?.style.setProperty('--open', (scrollY / innerHeight).toFixed(3)) // opening title fade, by raw scroll
      const step = clamp(Math.round(s.pos - 0.45), 0, STEPS.length - 1)
      if (step !== last) { last = step; setActive(step) }
      if (s.pos !== s.target) raf = requestAnimationFrame(tick)
    }
    const request = () => { if (!raf) raf = requestAnimationFrame(tick) }
    addEventListener('scroll', request, { passive: true }); addEventListener('resize', request); request()
    return () => { removeEventListener('scroll', request); removeEventListener('resize', request); cancelAnimationFrame(raf) }
  }, [ready, root])
  return { story, active }
}
