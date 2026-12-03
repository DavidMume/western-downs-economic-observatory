import { describe, it, expect } from 'vitest'
import observatory from '../../public/data/observatory.json'
import { blend } from './scroll'
import { STEPS, S, CHAPTERS, stageBox } from './scenes'

describe('scroll story', () => {
  it('cross-fade weights always sum to 1 and are a pure function of position (reversible)', () => {
    for (let pos = 0; pos <= STEPS.length; pos += 0.037) {
      const b = blend(pos), total = STEPS.reduce((s, _, k) => s + b.w(k), 0)
      expect(total).toBeCloseTo(1, 9)
      expect(blend(pos)).toMatchObject({ i: b.i, j: b.j, t: b.t }) // same input, same visual state: scrolling back restores it
    }
  })
  it('holds each step visual for the first half of the step, then morphs', () => {
    expect(blend(S.pyramid + 0.3).t).toBe(0)
    expect(blend(S.pyramid + 0.99).t).toBeGreaterThan(0.99)
  })
  it('keeps every earlier deep-link id and one first step per story chapter', () => {
    const ids = STEPS.flatMap(s => ('id' in s ? [s.id] : []))
    for (const legacy of ['territory', 'settlement', 'social', 'demography', 'economy', 'specialisation', 'change', 'investment']) expect(ids).toContain(legacy)
    expect(new Set(ids).size).toBe(ids.length)
    for (const added of ['visitor', 'constraints', 'tracker']) expect(ids).toContain(added)
    expect(CHAPTERS.slice(0, 12)).toEqual([...new Set(STEPS.map(s => s.chapter))])
  })
  it('lays visuals beside cards on desktop and inside the compact stage on phones', () => {
    expect(stageBox(1440, 836).x).toBeGreaterThan(500)
    const m = stageBox(390, 420); expect(m.x + m.w).toBeLessThanOrEqual(390); expect(m.y + m.h).toBeLessThanOrEqual(420)
  })
  it('never needs more particles than the 1,960 audited map dots', () => {
    const d = observatory, wd = d.regions[0]
    const ageDots = wd.age.reduce((s: number, a: { male: number; female: number }) => s + Math.round(a.male / 20) + Math.round(a.female / 20), 0)
    const jobDots = wd.industries.reduce((s: number, i: { workplace: number }) => s + Math.round(i.workplace / 10), 0)
    expect(d.mesh.dots).toBe(1960)
    expect(ageDots).toBeLessThanOrEqual(1960); expect(jobDots).toBeLessThanOrEqual(1960)
  })
})
