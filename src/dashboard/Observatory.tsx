import { useEffect, useMemo, useRef, useState } from 'react'
import { geoMercator, geoPath, scaleLinear } from 'd3'
import type { Data, Geo, Language, Region } from '../types'
import { translations } from '../i18n/translations'
import { colors } from '../config/design'
import { tweenNumber } from '../motion/tokens'

export const metrics = ['erp', 'population', 'income', 'rent', 'participation', 'unemployment', 'dependency', 'workplaceHHI'] as const
export const years = [2011, 2016, 2021, 2025] as const

/** Value for a region/indicator/year, or null when the source has no observation (never back-filled). */
export function metricValue(r: Region, key: string, year: number): number | null {
  if (key === 'population') return r.history.find(h => h.year === year)?.population ?? null
  if (key === 'erp') return r.erp.series[String(year)] ?? null
  if (year !== 2021) return null
  return r[key as keyof Region] as number
}

const SOURCES: Record<string, string> = {
  erp: 'ABS Regional population 2024–25 (3218.0), DS0002/DS0004', population: 'ABS Census 2021 TSP T01', income: 'ABS Census 2021 GCP G02', rent: 'ABS Census 2021 GCP G02',
  participation: 'ABS Census 2021 GCP G43', unemployment: 'ABS Census 2021 GCP G43', dependency: 'ABS Census 2021 GCP G01', workplaceHHI: 'ABS Census 2021 WPP W09',
}

export default function Observatory({ data, geo, lang }: { data: Data; geo: Geo | null; lang: Language }) {
  const [code, setCode] = useState('LGA37310'), [compare, setCompare] = useState('3'), [metric, setMetric] = useState<string>('erp'), [year, setYear] = useState(2025)
  const t = translations[lang], loc = lang === 'en' ? 'en-AU' : 'es-CO'
  const label: Record<string, string> = { erp: t.erpLine, population: t.censusCount, income: t.income, rent: t.rent, participation: t.participation, unemployment: t.unemployment, dependency: t.dependencyShort, workplaceHHI: t.hhi }
  const unit = ['income', 'rent'].includes(metric) ? t.aud : ['population', 'erp'].includes(metric) ? t.persons : metric === 'dependency' ? t.ratio : metric === 'workplaceHHI' ? '0–1' : t.percent
  const digits = metric === 'workplaceHHI' ? 3 : ['population', 'erp', 'income', 'rent'].includes(metric) ? 0 : 1
  const fmt = (v: number | null) => v === null ? t.noData : v.toLocaleString(loc, { maximumFractionDigits: digits, minimumFractionDigits: digits === 1 ? 1 : 0 })
  const definition = metric === 'erp' ? t.erpDefinition : metric === 'population' ? t.populationDefinition : metric === 'workplaceHHI' ? t.classified : metric === 'dependency' ? t.dependencyDefinition : metric === 'income' || metric === 'rent' ? t.housingNote : t.rateDefinition
  const a = data.regions.find(r => r.code === code)!, b = data.regions.find(r => r.code === compare)!
  const values = data.regions.map(r => ({ r, v: metricValue(r, metric, year) }))
  const lgaValues = values.filter(x => x.r.code !== '3' && x.v !== null).map(x => x.v!)
  // Population counts are not comparable across areas of different size, so the council map is shaded only for rates and medians.
  const mapMetric = !['erp', 'population'].includes(metric) && lgaValues.length > 0
  const shade = scaleLinear<string>().domain([Math.min(...lgaValues), Math.max(...lgaValues)]).range([colors.sand, colors.forest])
  // Counts: bars scale to the councils and Queensland is shown as a value only, so its 5.7 million does not flatten the comparison.
  const counts = ['erp', 'population'].includes(metric)
  const top = Math.max(...values.filter(x => !(counts && x.r.code === '3')).map(x => x.v ?? 0)) || 1
  const { path, shapes } = useMemo(() => {
    const shapes = geo?.features ?? []; if (!shapes.length) return { path: null, shapes }
    return { path: geoPath(geoMercator().fitExtent([[8, 8], [312, 272]], { type: 'FeatureCollection', features: shapes } as never)), shapes }
  }, [geo])
  const download = () => {
    const rows = [['region', 'code', 'year', 'metric', 'value', 'unit', 'source', 'geography'], ...values.map(({ r, v }) => [r.name, r.code, year, metric, v ?? '', unit, SOURCES[metric], metric === 'erp' ? 'LGA 2025 / STE' : 'ASGS Edition 3; 2021 LGA/STE'])]
    const url = URL.createObjectURL(new Blob(['﻿' + rows.map(row => row.map(c => '"' + String(c).replaceAll('"', '""') + '"').join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a'); link.href = url; link.download = `western-downs-${metric}-${year}.csv`; link.click(); URL.revokeObjectURL(url)
  }
  return <section className="observatory" id="observatory" data-chapter="observatory" aria-labelledby="observatory-title">
    <div className="obs-head"><p className="kicker">{t.observatoryKicker}</p><h2 id="observatory-title">{t.observatoryTitle}</h2><p className="lede">{t.observatoryText}</p></div>
    <div className="obs-grid">
      <div className="obs-controls">
        <label htmlFor="obs-metric">{t.metric}<select id="obs-metric" value={metric} onChange={e => setMetric(e.target.value)}>{metrics.map(k => <option key={k} value={k}>{label[k]}</option>)}</select></label>
        <label htmlFor="obs-year">{t.period}<select id="obs-year" value={year} onChange={e => setYear(Number(e.target.value))}>{years.map(y => <option key={y} value={y}>{y}</option>)}</select></label>
        <label htmlFor="obs-region">{t.region}<select id="obs-region" value={code} onChange={e => setCode(e.target.value)}>{data.regions.map(r => <option key={r.code} value={r.code}>{r.name}</option>)}</select></label>
        <label htmlFor="obs-compare">{t.compare}<select id="obs-compare" value={compare} onChange={e => setCompare(e.target.value)}>{data.regions.map(r => <option key={r.code} value={r.code}>{r.name}</option>)}</select></label>
        <div className="obs-actions"><button onClick={download}>{t.download}</button><a href="/data/indicators.csv" download>{t.allData}</a><a href="/data/sources.json" download>{t.downloadSources}</a></div>
      </div>
      <div className="obs-main">
        <div className="obs-compare" aria-live="polite">{[a, b].map((r, i) => { const v = metricValue(r, metric, year)
          return <div className={`obs-card ${i ? 'alt' : ''}`} key={i}><span className="obs-region">{r.name}</span><AnimatedValue value={v} format={fmt} /><small>{label[metric]} · {unit} · {year}</small></div> })}</div>
        <div className="obs-bars" role="list" aria-label={t.allRegions}><p className="obs-sub">{t.allRegions} · {year}</p>
          {values.map(({ r, v }) => <div role="listitem" key={r.code} className={`obs-bar ${r.code === code ? 'sel' : r.code === compare ? 'cmp' : ''}`}><span>{r.name}</span><div className="obs-track">{v !== null && !(counts && r.code === '3') && <i style={{ width: `${(v / top) * 100}%` }} />}</div><b>{v === null ? '—' : fmt(v) + (unit === t.percent ? '%' : '')}</b></div>)}
        </div>
        <div className="obs-foot">
          <div className="obs-def"><p><b>{t.definition}.</b> {definition}</p><p><b>{t.source}.</b> {SOURCES[metric]} · <b>{t.geography}:</b> {metric === 'erp' ? 'LGA 2025 / STE' : 'LGA/STE 2021'}</p></div>
          {path && <figure className="obs-map"><svg viewBox="0 0 320 280" role="img" aria-label={t.mapCaption}>{shapes.map(f => { const r = data.regions.find(x => x.code === 'LGA' + f.properties.LGA_CODE21), v = r && mapMetric ? metricValue(r, metric, year) : null
            return <path key={f.properties.LGA_CODE21} d={path(f) || ''} fill={v === null ? colors.paper : shade(v)} stroke={f.properties.LGA_CODE21 === code.replace('LGA', '') ? colors.charcoal : colors.ivory} strokeWidth={f.properties.LGA_CODE21 === code.replace('LGA', '') ? 2 : 1}><title>{`${f.properties.LGA_NAME21}: ${v === null ? t.noData : fmt(v)}`}</title></path> })}</svg><figcaption>{t.mapCaption}{!mapMetric && ` — ${t.noData.toLowerCase()}`}</figcaption></figure>}
        </div>
      </div>
    </div>
  </section>
}

/** Headline value that eases from its previous number to the new one on selection changes (motion tokens; instant
 * under reduced motion). The accessible text and the settled DOM text are always the exact formatted value. */
function AnimatedValue({ value, format }: { value: number | null; format: (v: number | null) => string }) {
  const el = useRef<HTMLElement>(null), prev = useRef<number | null>(value)
  useEffect(() => {
    const from = prev.current; prev.current = value
    if (value === null || from === null || !el.current) { if (el.current) el.current.textContent = format(value); return }
    return tweenNumber(from, value, v => { if (el.current) el.current.textContent = v === value ? format(value) : format(v) })
  }, [value, format])
  return <strong ref={el} className={value === null ? 'na' : ''} aria-label={format(value)}>{format(value)}</strong>
}
