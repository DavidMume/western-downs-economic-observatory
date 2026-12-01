import { useEffect, useRef, useState, type ReactNode } from 'react'
import { geoMercator, geoPath, scaleLinear, scaleLog, line, max, min } from 'd3'
import type { Geo, Language, Region, Industry } from '../types'
import { translations } from '../i18n/translations'
import { colors } from '../config/design'

const loc = (l: Language) => (l === 'en' ? 'en-AU' : 'es-CO')
export const fmtNum = (l: Language, v: number, d = 0) => v.toLocaleString(loc(l), { maximumFractionDigits: d, minimumFractionDigits: d })
const signed = (l: Language, v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + fmtNum(l, Math.abs(v))
const name = (l: Language, s: Industry) => (l === 'en' ? s.name : s.es)

/** Measures a container so SVG text renders at true pixel size on every screen. */
function useWidth<T extends HTMLElement>(fallback = 640) {
  const ref = useRef<T>(null), [w, setW] = useState(fallback)
  useEffect(() => {
    if (!ref.current) return
    const o = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))))
    o.observe(ref.current); return () => o.disconnect()
  }, [])
  return [ref, w] as const
}

/** Editorial figure: title, chart, source line and an optional accessible data table. */
export function Figure({ title, note, source, table, children, className = '' }: { title: string; note?: string; source: ReactNode; table?: { head: string[]; rows: (string | number)[][]; label: string }; children: ReactNode; className?: string }) {
  return <figure className={`figure ${className}`}>
    <figcaption><h3 className="figure-title">{title}</h3>{note && <p className="figure-note">{note}</p>}</figcaption>
    {children}
    <p className="source-label">{source}</p>
    {table && <details className="data-table"><summary>{table.label}</summary><div className="table-scroll"><table><thead><tr>{table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => j ? <td key={j}>{c}</td> : <th key={j} scope="row">{c}</th>)}</tr>)}</tbody></table></div></details>}
  </figure>
}

/** Hero cartography: official boundary and the audited Mesh Block dots, drawn as data art (no photograph). */
export function HeroDots({ boundary, dots }: { boundary: Geo | null; dots: Geo | null }) {
  const wd = boundary?.features.find(f => f.properties.LGA_CODE21 === '37310')
  if (!wd) return <div className="hero-dots" />
  const p = geoMercator().fitExtent([[24, 24], [576, 576]], wd), path = geoPath(p)
  return <svg className="hero-dots" viewBox="0 0 600 600" role="img" aria-label="Western Downs boundary with one dot per 20 residents">
    <path d={path(wd) || ''} className="hero-boundary" />
    <g className="hero-dot-layer">{dots?.features.map((f, i) => { const [x, y] = p(f.geometry.coordinates)!; return <circle key={i} cx={x} cy={y} r={f.properties.people === 20 ? 1.9 : 1.1} /> })}</g>
  </svg>
}

/** ERP (annual line) and Census counts (rings), never joined. Annotated with the Census growth by period. */
export function PopulationChart({ region, lang }: { region: Region; lang: Language }) {
  const [ref, w] = useWidth<HTMLDivElement>(), t = translations[lang], h = w < 480 ? 300 : 340
  const erp = Object.entries(region.erp.series).map(([y, v]) => ({ year: +y, v }))
  const all = [...erp.map(d => d.v), ...region.history.map(d => d.population)]
  const m = { l: w < 480 ? 46 : 58, r: 16, t: 28, b: 34 }
  const x = scaleLinear().domain([2001, 2025]).range([m.l, w - m.r]), y = scaleLinear().domain([Math.floor(min(all)! / 1000) * 1000 - 500, Math.ceil(max(all)! / 1000) * 1000 + 500]).range([h - m.b, m.t]).nice()
  const path = line<{ year: number; v: number }>().x(d => x(d.year)).y(d => y(d.v))(erp)
  const [a, b] = [region.history[1].population / region.history[0].population - 1, region.history[2].population / region.history[1].population - 1].map(v => fmtNum(lang, v * 100, 1))
  const ann = t.growthAnn(a, b), last = erp[erp.length - 1]
  return <div ref={ref} className="chart-svg">
    <div className="legend-row"><span className="key key-line">{t.erpLine}</span><span className="key key-ring">{t.censusCount}</span></div>
    <svg width={w} height={h} role="img" aria-label={`${t.erpLine}; ${t.censusCount}`}>
      {y.ticks(5).map(v => <g key={v}><line x1={m.l} x2={w - m.r} y1={y(v)} y2={y(v)} className="grid" /><text x={m.l - 8} y={y(v) + 4} textAnchor="end" className="tick">{fmtNum(lang, v / 1000, 0)}k</text></g>)}
      {[2001, 2006, 2011, 2016, 2021, 2025].filter(v => w > 420 || v % 10 === 1 || v === 2025).map(v => <text key={v} x={x(v)} y={h - 10} textAnchor="middle" className="tick">{v}</text>)}
      <rect x={x(2011)} y={m.t} width={x(2016) - x(2011)} height={h - m.b - m.t} className="period" />
      <path d={path || ''} className="erp-line" />
      {region.history.map(d => <circle key={d.year} cx={x(d.year)} cy={y(d.population)} r={5} className="census-ring"><title>{`${d.year}: ${fmtNum(lang, d.population)}`}</title></circle>)}
      <text x={(x(2011) + x(2016)) / 2} y={m.t + 14} textAnchor="middle" className="annotation">{ann[0]}</text>
      <text x={(x(2016) + x(2021)) / 2} y={m.t + 14} textAnchor="middle" className="annotation">{ann[1]}</text>
      <circle cx={x(last.year)} cy={y(last.v)} r={4} fill={colors.forest} />
      <text x={x(last.year) - 6} y={y(last.v) - 12} textAnchor="end" className="annotation strong">{fmtNum(lang, last.v)}</text>
    </svg>
  </div>
}

/** Population pyramid as shares, with Queensland as an outline for structural comparison. */
export function Pyramid({ region, state, lang }: { region: Region; state: Region; lang: Language }) {
  const [ref, w] = useWidth<HTMLDivElement>(), t = translations[lang]
  // Shares of all persons; the four bands from 85 upward are merged into one "85+" row so nothing is dropped.
  const share = (r: Region) => {
    const tot = r.age.reduce((s, a) => s + a.male + a.female, 0), rows = r.age.map(a => ({ age: a.age, m: 100 * a.male / tot, f: 100 * a.female / tot }))
    const old = rows.slice(17); return [...rows.slice(0, 17), { age: '85+', m: old.reduce((s, a) => s + a.m, 0), f: old.reduce((s, a) => s + a.f, 0) }]
  }
  const wd = share(region), q = share(state)
  const rowH = w < 480 ? 15 : 18, h = wd.length * rowH + 40, mid = w / 2, gap = w < 480 ? 34 : 44
  const x = scaleLinear().domain([0, 5]).range([0, mid - gap - 8])
  const rows = [...wd].reverse(), qrows = [...q].reverse()
  const outline = (side: 'm' | 'f') => qrows.map((d, i) => { const px = side === 'm' ? mid - gap / 2 - x(d[side]) : mid + gap / 2 + x(d[side]); return `${i ? 'L' : 'M'}${px},${i * rowH + 10} L${px},${(i + 1) * rowH + 10}` }).join(' ')
  return <div ref={ref} className="chart-svg">
    <div className="legend-row"><span className="key key-male">{t.male}</span><span className="key key-female">{t.female}</span><span className="key key-outline">{t.queensland}</span></div>
    <svg width={w} height={h} role="img" aria-label={t.pyramidTitle}>
      {rows.map((d, i) => <g key={d.age} transform={`translate(0,${i * rowH + 10})`}>
        <rect x={mid - gap / 2 - x(d.m)} width={x(d.m)} height={rowH - 3} className="bar-male"><title>{`${d.age} · ${t.male}: ${fmtNum(lang, d.m, 1)}%`}</title></rect>
        <rect x={mid + gap / 2} width={x(d.f)} height={rowH - 3} className="bar-female"><title>{`${d.age} · ${t.female}: ${fmtNum(lang, d.f, 1)}%`}</title></rect>
        <text x={mid} y={rowH - 6} textAnchor="middle" className="tick">{d.age.replace('–', '-')}</text>
      </g>)}
      <path d={outline('m')} className="q-outline" /><path d={outline('f')} className="q-outline" />
      {[0, 2, 4].map(v => <g key={v}><text x={mid - gap / 2 - x(v)} y={h - 4} textAnchor="middle" className="tick">{v}%</text><text x={mid + gap / 2 + x(v)} y={h - 4} textAnchor="middle" className="tick">{v}%</text></g>)}
    </svg>
  </div>
}

/** Dumbbell: employed residents vs employment located in the region, per industry (HTML rows stay legible on phones). */
export function Dumbbell({ region, lang }: { region: Region; lang: Language }) {
  const t = translations[lang], rows = [...region.industries].sort((a, b) => b.workplace - a.workplace), top = max(rows, d => Math.max(d.resident, d.workplace))!
  const x = (v: number) => `${(v / top) * 100}%`
  return <div className="rows">
    <div className="legend-row"><span className="key key-dot-res">{t.resident}</span><span className="key key-dot-work">{t.workplace}</span></div>
    {rows.map(s => <div className="row" key={s.id}>
      <span className="row-label">{name(lang, s)}</span>
      <div className="row-track"><span className="dumbbell-bar" style={{ left: x(Math.min(s.resident, s.workplace)), width: `calc(${x(Math.abs(s.workplace - s.resident))})` }} />
        <span className="mark mark-res" style={{ left: x(s.resident) }} title={`${t.resident}: ${fmtNum(lang, s.resident)}`} />
        <span className="mark mark-work" style={{ left: x(s.workplace) }} title={`${t.workplace}: ${fmtNum(lang, s.workplace)}`} /></div>
      <span className="row-value">{fmtNum(lang, s.workplace)}<small>{fmtNum(lang, s.resident)}</small></span>
    </div>)}
  </div>
}

/** Lollipop on a log2 scale: LQ = 1 is the Queensland benchmark. */
export function LqLollipop({ region, lang }: { region: Region; lang: Language }) {
  const rows = [...region.industries].sort((a, b) => b.workplaceLQ - a.workplaceLQ)
  const x = scaleLog().base(2).domain([0.125, 8]).range([0, 100]).clamp(true), one = x(1)
  return <div className="rows lq">
    {rows.map(s => { const v = s.workplaceLQ, p = x(v), hi = v >= 1
      return <div className={`row ${['A', 'B', 'D'].includes(s.id) ? 'em' : ''}`} key={s.id}>
        <span className="row-label">{name(lang, s)}</span>
        <div className="row-track"><span className="lq-one" style={{ left: `${one}%` }} />
          <span className={`stem ${hi ? 'up' : 'down'}`} style={{ left: `${Math.min(p, one)}%`, width: `${Math.abs(p - one)}%` }} />
          <span className={`mark ${hi ? 'mark-up' : 'mark-down'}`} style={{ left: `${p}%` }} title={`LQ ${fmtNum(lang, v, 2)}`} /></div>
        <span className="row-value">{fmtNum(lang, v, 2)}×</span>
      </div> })}
    <div className="row lq-tick-row" aria-hidden="true"><span className="row-label" /><div className="row-track lq-ticks">{[0.25, 0.5, 1, 2, 4, 8].map(v => <span key={v} style={{ left: `${x(v)}%` }}>{v < 1 ? fmtNum(lang, v, 2) : v}</span>)}</div><span /></div>
  </div>
}

/** HHI strip: where each comparison region sits between perfect diversity (1/19) and full concentration. */
export function HhiStrip({ regions, lang, focus }: { regions: Region[]; lang: Language; focus: string }) {
  const [ref, w] = useWidth<HTMLDivElement>(), xs = scaleLinear().domain([0.05, 0.12]).range([16, w - 16])
  const sorted = [...regions].sort((a, b) => a.workplaceHHI - b.workplaceHHI)
  return <div ref={ref} className="chart-svg">
    <svg width={w} height={sorted.length * 22 + 40} role="img" aria-label={translations[lang].hhi}>
      <line x1={16} x2={w - 16} y1={20} y2={20} className="axis" />
      {[0.05, 0.07, 0.09, 0.11].map(v => <text key={v} x={xs(v)} y={12} textAnchor="middle" className="tick">{fmtNum(lang, v, 2)}</text>)}
      {sorted.map((r, i) => <g key={r.code} transform={`translate(0,${i * 22 + 40})`}><circle cx={xs(r.workplaceHHI)} cy={0} r={r.code === focus ? 6 : 4.5} className={r.code === focus ? 'dot-focus' : 'dot-other'} /><text x={xs(r.workplaceHHI) + (xs(r.workplaceHHI) > w * 0.6 ? -10 : 10)} y={4} textAnchor={xs(r.workplaceHHI) > w * 0.6 ? 'end' : 'start'} className={r.code === focus ? 'label strong' : 'label'}>{r.name} · {fmtNum(lang, r.workplaceHHI, 3)}</text></g>)}
    </svg>
  </div>
}

/** Waterfall: 2011 employed residents → state, mix, residual → 2021. Components sum exactly (audited identity). */
export function Waterfall({ region, lang }: { region: Region; lang: Language }) {
  const [ref, w] = useWidth<HTMLDivElement>(), t = translations[lang], h = 300
  const sum = (k: 'state' | 'mix' | 'competitive') => region.industries.reduce((s, i) => s + i.shiftShare[k], 0)
  const start = region.industries.reduce((s, i) => s + i.history['2011'], 0), end = region.industries.reduce((s, i) => s + i.history['2021'], 0)
  const steps = [{ k: t.stateEffect, v: sum('state') }, { k: t.mixEffect, v: sum('mix') }, { k: t.competitive, v: sum('competitive') }]
  let run = start
  const bars = [{ k: t.base2011, a: 0, b: start, total: true }, ...steps.map(s => { const a = run; run += s.v; return { k: s.k, a, b: run, total: false } }), { k: t.end2021, a: 0, b: end, total: true }]
  const lo = Math.floor((min(bars.filter(b => !b.total).flatMap(b => [b.a, b.b]))! - 800) / 1000) * 1000
  const y = scaleLinear().domain([lo, max(bars, b => Math.max(b.a, b.b))! + 600]).range([h - 46, 18]), bw = (w - 40) / bars.length
  return <div ref={ref} className="chart-svg">
    <svg width={w} height={h} role="img" aria-label={t.waterfallTitle}>
      {y.ticks(4).map(v => <g key={v}><line x1={34} x2={w} y1={y(v)} y2={y(v)} className="grid" /><text x={30} y={y(v) + 4} textAnchor="end" className="tick">{fmtNum(lang, v / 1000, 0)}k</text></g>)}
      {bars.map((b, i) => { const top = y(Math.max(b.a, b.b)), bot = b.total ? y(lo) : y(Math.min(b.a, b.b)), cx = 40 + i * bw + bw / 2
        const cls = b.total ? 'wf-total' : b.b >= b.a ? 'wf-up' : 'wf-down', v = b.total ? fmtNum(lang, b.b) : signed(lang, b.b - b.a)
        return <g key={b.k}><rect x={40 + i * bw + bw * 0.14} y={top} width={bw * 0.72} height={Math.max(1, bot - top)} className={cls} />
          {i < bars.length - 1 && <line x1={40 + i * bw + bw * 0.86} x2={40 + (i + 1) * bw + bw * 0.14} y1={y(b.b)} y2={y(b.b)} className="wf-connector" />}
          <text x={cx} y={top - 6} textAnchor="middle" className="annotation strong">{v}</text>
          <foreignObject x={40 + i * bw} y={h - 42} width={bw} height={42}><p className="wf-label">{b.k}</p></foreignObject></g> })}
    </svg>
  </div>
}

/** Diverging bars of the regional residual by industry. */
export function ResidualBars({ region, lang }: { region: Region; lang: Language }) {
  const rows = [...region.industries].sort((a, b) => a.shiftShare.competitive - b.shiftShare.competitive), m = max(rows, d => Math.abs(d.shiftShare.competitive))!
  return <div className="rows diverging">{rows.map(s => { const v = s.shiftShare.competitive, wpc = Math.abs(v) / m * 50
    return <div className="row" key={s.id}><span className="row-label">{name(lang, s)}</span>
      <div className="row-track"><span className="zero" /><span className={v < 0 ? 'neg' : 'pos'} style={v < 0 ? { right: '50%', width: `${wpc}%` } : { left: '50%', width: `${wpc}%` }} /></div>
      <span className="row-value">{signed(lang, Math.round(v))}</span></div> })}</div>
}

/** Small multiples: one dot strip per indicator, five regions each, Western Downs highlighted. */
export function CompareStrips({ regions, lang, focus, metrics }: { regions: Region[]; lang: Language; focus: string; metrics: { key: string; label: string; get: (r: Region) => number; unit: 'aud' | 'pct' | 'n' }[] }) {
  return <div className="strips">{metrics.map(m => { const vals = regions.map(m.get), lo = min(vals)!, hi = max(vals)!, pad = (hi - lo) * 0.08 || 1
    const p = (v: number) => ((v - lo + pad) / (hi - lo + 2 * pad)) * 100, f = (v: number) => m.unit === 'aud' ? `A$${fmtNum(lang, v)}` : m.unit === 'pct' ? `${fmtNum(lang, v, 1)}%` : fmtNum(lang, v, 1)
    const wd = regions.find(r => r.code === focus)!
    return <div className="strip" key={m.key}><p className="strip-label">{m.label}</p>
      <div className="strip-track">{regions.map(r => <span key={r.code} className={`strip-dot ${r.code === focus ? 'focus' : r.code === '3' ? 'state' : ''}`} style={{ left: `${p(m.get(r))}%` }} title={`${r.name}: ${f(m.get(r))}`} />)}</div>
      <p className="strip-values"><b>{f(m.get(wd))}</b> Western Downs · <span>{f(m.get(regions.find(r => r.code === '3')!))} Queensland</span></p>
      <p className="strip-range">{f(lo)} – {f(hi)}</p></div> })}</div>
}
