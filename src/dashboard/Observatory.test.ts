import {describe,it,expect} from 'vitest'
import {metricValue} from './Observatory'
import {translations} from '../i18n/translations'
import type {Region} from '../types'
const r={history:[{year:2011,population:100},{year:2021,population:120}],income:1000} as Region
describe('period integrity',()=>{it('uses the selected observed year',()=>expect(metricValue(r,'population',2011)).toBe(100));it('never backfills 2021 income into 2011',()=>expect(metricValue(r,'income',2011)).toBeNull());it('returns null for missing population years',()=>expect(metricValue(r,'population',2016)).toBeNull())})
it('provides matching translation keys and chapter counts',()=>{expect(Object.keys(translations.en).sort()).toEqual(Object.keys(translations.es).sort());expect(translations.en.chapters.length).toBe(translations.es.chapters.length)})
it('keeps ERP and Census counts as separate series',()=>{const e={...r,erp:{series:{'2025':130}}} as unknown as Region;expect(metricValue(e,'erp',2025)).toBe(130);expect(metricValue(e,'population',2025)).toBeNull();expect(metricValue(e,'income',2025)).toBeNull()})
it('states the required non-affiliation disclaimer in both languages',()=>{expect(translations.en.independent).toContain('not affiliated with, endorsed by, or commissioned by Western Downs Regional Council');expect(translations.es.independent).toContain('No está afiliado, avalado ni encargado por Western Downs Regional Council')})
