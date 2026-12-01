import { describe, it, expect } from 'vitest'
import { translations } from './translations'

// Collects every number written in a value (thousands/decimal separators removed), so EN and ES can be compared.
const numbers = (v: unknown): string[] => {
  if (typeof v === 'string') return (v.match(/\d[\d.,]*\d|\d/g) ?? []).map(n => n.replace(/[.,]/g, ''))
  if (typeof v === 'function') return numbers(v(...Array.from({ length: 6 }, (_, i) => `§${i}`)))
  if (Array.isArray(v)) return v.flatMap(numbers)
  if (v && typeof v === 'object') return Object.values(v).flatMap(numbers)
  return []
}
const walk = (a: Record<string, unknown>, b: Record<string, unknown>, path = ''): [string, unknown, unknown][] =>
  Object.keys(a).flatMap(k => (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? walk(a[k] as Record<string, unknown>, b[k] as Record<string, unknown>, `${path}${k}.`) : [[path + k, a[k], b[k]] as [string, unknown, unknown]]))

describe('bilingual copy', () => {
  it('has the same keys and chapter structure in both languages', () => {
    expect(Object.keys(translations.en).sort()).toEqual(Object.keys(translations.es).sort())
    expect(translations.en.chapters.map(c => c.id)).toEqual(translations.es.chapters.map(c => c.id))
    expect(translations.en.atlas.steps.length).toBe(translations.es.atlas.steps.length)
    expect(translations.en.opp.length).toBe(translations.es.opp.length)
  })
  it('never states a different figure in Spanish than in English', () => {
    const skip = new Set(['quote', 'quoteSource', 'status', 'statusMix']) // quote is a translation of a sourced phrase; status labels are words
    for (const [path, en, es] of walk(translations.en as never, translations.es as never)) {
      if (skip.has(path.split('.')[0])) continue
      expect.soft(numbers(es).sort(), path).toEqual(numbers(en).sort())
    }
  })
  it('passes data placeholders through every templated sentence', () => {
    for (const lang of ['en', 'es'] as const) {
      const t = translations[lang]
      t.key.forEach(f => expect(f('§0', '§1', '§2', '§3')).toContain('§0'))
      t.chapters.filter(c => c.why).forEach(c => expect(c.finding('§0', '§1', '§2', '§3', '§4')).toContain('§0'))
      expect(t.statusMix({ Complete: 1, Underway: 2 })).toMatch(/1 .*2 /)
    }
  })
})
