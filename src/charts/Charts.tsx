import type { ReactNode } from 'react'
import { max, min } from 'd3'
import type { Language, Region } from '../types'

const loc = (l: Language) => (l === 'en' ? 'en-AU' : 'es-CO')
// Intl.NumberFormat construction is expensive; reuse one formatter per locale and precision (also used per frame).
const formatters = new Map<string, Intl.NumberFormat>()
export const numberFormat = (l: Language, d = 0) => { const k = `${l}${d}`; let f = formatters.get(k); if (!f) { f = new Intl.NumberFormat(loc(l), { maximumFractionDigits: d, minimumFractionDigits: d }); formatters.set(k, f) } return f }
export const fmtNum = (l: Language, v: number, d = 0) => numberFormat(l, d).format(v)

/** Editorial figure: title, chart, source line and an optional accessible data table. */
export function Figure({ title, note, source, table, children, className = '' }: { title: string; note?: string; source: ReactNode; table?: { head: string[]; rows: (string | number)[][]; label: string }; children: ReactNode; className?: string }) {
  return <figure className={`figure ${className}`}>
    <figcaption><h3 className="figure-title">{title}</h3>{note && <p className="figure-note">{note}</p>}</figcaption>
    {children}
    <p className="source-label">{source}</p>
    {table && <details className="data-table"><summary>{table.label}</summary><div className="table-scroll"><table><thead><tr>{table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => j ? <td key={j}>{c}</td> : <th key={j} scope="row">{c}</th>)}</tr>)}</tbody></table></div></details>}
  </figure>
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
