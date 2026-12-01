import {describe,it,expect} from 'vitest'
import {metricValue} from './Observatory'
import {translations} from '../i18n/translations'
import type {Region} from '../types'
const r={history:[{year:2011,population:100},{year:2021,population:120}],income:1000} as Region
describe('period integrity',()=>{it('uses the selected observed year',()=>expect(metricValue(r,'population',2011)).toBe(100));it('never backfills 2021 income into 2011',()=>expect(metricValue(r,'income',2011)).toBeNull());it('returns null for missing population years',()=>expect(metricValue(r,'population',2016)).toBeNull())})
it('provides matching translation keys and chapter counts',()=>{expect(Object.keys(translations.en).sort()).toEqual(Object.keys(translations.es).sort());expect(translations.en.chapters.length).toBe(translations.es.chapters.length)})
