import { describe, it, expect } from 'vitest'
import observatory from '../../public/data/observatory.json'
import { eventSpend } from './Strategy'
import { strategyText } from '../i18n/strategy'
import { translations } from '../i18n/translations'
import { STEPS } from '../story/scenes'
import type { Council } from '../types'

const co = observatory.council as unknown as Council

describe('Council strategy tracker', () => {
  it('computes the event scenario exactly as the stated formula, with no multiplier', () => {
    const r = eventSpend({ attendees: 10000, nonLocal: 50, stay: 2, daily: 150, additionality: 50, retention: 60 })
    expect(r).toEqual({ gross: 1_500_000, additional: 750_000, retained: 450_000 })
    expect(eventSpend({ attendees: 0, nonLocal: 50, stay: 2, daily: 150, additionality: 50, retention: 60 }).retained).toBe(0)
  })
  it('never reports a gap where the observation is not comparable', () => {
    for (const t of co.targets) {
      if (t.gap) expect(['comparable', 'awaiting']).toContain(t.status)
      if (t.status === 'unavailable') expect(t.latest).toBeFalsy()
    }
  })
  it('has copy for every status, note and new story step in both languages', () => {
    for (const l of ['en', 'es'] as const) {
      for (const t of co.targets) { expect(strategyText[l].c.status[t.status]).toBeTruthy(); expect(strategyText[l].notes[t.noteKey]).toBeTruthy() }
      for (const s of STEPS) expect(translations[l].story.steps[s.key]).toBeTypeOf('function')
    }
    expect(Object.keys(strategyText.en.notes).sort()).toEqual(Object.keys(strategyText.es.notes).sort())
  })
  it('keeps approximate locality markers within the regional display bounds (not a polygon containment test)', () => {
    for (const p of co.places) { expect(p.lng).toBeGreaterThan(149.09); expect(p.lng).toBeLessThan(151.68); expect(p.lat).toBeGreaterThan(-28.02); expect(p.lat).toBeLessThan(-25.59) }
  })
})
