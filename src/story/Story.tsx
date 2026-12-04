import { lazy, memo, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Data, Language } from '../types'
import { translations } from '../i18n/translations'
import { region as config } from '../config/region'
import { Boundary } from '../components/Editorial'
import { fmtNum } from '../charts/Charts'
import { STEPS, CHAPTERS } from './scenes'
import { useScrollStory } from './scroll'
import ChartStage from './ChartStage'
import type { Bridge } from './MapStage'
import { strategyText } from '../i18n/strategy'

const MapStage = lazy(() => import('./MapStage'))
const LEGEND_COLORS = { income: ['#E8DDCB', '#B9C2A6', '#6F8F79', '#173D35'], warm: ['#EFE0CF', '#DDB096', '#C5866A', '#8F4A33'] }

// Before the data arrive (data = null) the story renders only its opening: index.html contains exactly that
// markup, and React hydrates it in place, so the first paint is never re-created (LCP stays at first paint).
export default function Story({ data, lang }: { data: Data | null; lang: Language }) {
  const root = useRef<HTMLElement>(null), bridge = useRef<Bridge>({ project: () => null, dots: null })
  const { story, active } = useScrollStory(root, !!data)
  // MapLibre (~1 MB) is fetched on the reader's first interaction (or at once for deep links), keeping it off the
  // critical path: the opening title does not need the map.
  const [mapOn, setMapOn] = useState(() => typeof location !== 'undefined' && !!location.hash)
  useEffect(() => {
    if (mapOn) return
    const on = () => setMapOn(true), evs = ['scroll', 'pointermove', 'pointerdown', 'keydown', 'touchstart'] as const
    evs.forEach(e => addEventListener(e, on, { once: true, passive: true }))
    return () => evs.forEach(e => removeEventListener(e, on))
  }, [mapOn])
  // Opening: title and tint fade with raw scroll. Opacity is written to two composited elements only
  // (no inherited CSS variable, so no style recalculation of the whole story) and only while it changes.
  const opening = useRef<HTMLDivElement>(null), tint = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0, last = -1
    const paint = () => { raf = 0; const v = Math.min(1, scrollY / innerHeight); if (v === last || (v >= 1 && last >= 1)) return; last = v
      if (opening.current) opening.current.style.opacity = String(Math.max(0, 1 - v * 1.4))
      if (tint.current) tint.current.style.opacity = String(Math.max(0, 0.9 - v * 1.25)) }
    const on = () => { if (!raf) raf = requestAnimationFrame(paint) }
    addEventListener('scroll', on, { passive: true }); paint()
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])
  const t = translations[lang], n = (v: number, d = 0) => fmtNum(lang, v, d)

  // Every number in the narrative comes from the audited dataset.
  const d = useMemo(() => {
    if (!data) return null
    const wd = data.regions.find(r => r.code === config.code)!, q = data.regions.find(r => r.code === '3')!
    const n = (v: number, dp = 0) => fmtNum(lang, v, dp), signed = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + n(Math.abs(Math.round(v)))
    const ind = Object.fromEntries(wd.industries.map(i => [i.id, i]))
    const jobs = wd.industries.reduce((s, i) => s + i.workplace, 0), qJobs = q.industries.reduce((s, i) => s + i.workplace, 0)
    const ss = (k: 'state' | 'mix' | 'competitive' | 'change') => wd.industries.reduce((s, i) => s + i.shiftShare[k], 0)
    const ages = wd.age.reduce((s, a) => s + a.male + a.female, 0)
    const ageDots = wd.age.slice(0, 17).reduce((s, a) => s + Math.round(a.male / 20) + Math.round(a.female / 20), 0)
      + Math.round(wd.age.slice(17).reduce((s, a) => s + a.male, 0) / 20) + Math.round(wd.age.slice(17).reduce((s, a) => s + a.female, 0) / 20)
    const sa2 = Object.fromEntries(data.social.map(s => [s.name, s]))
    const counts = Object.fromEntries(t.statusOrder.map(s => [s, data.projects.filter(p => p.status === s).length]))
    const cats = data.mesh.byCategory, pct = (v: number) => n((100 * v) / data.mesh.population, 1)
    const idx = (r: typeof wd) => n((100 * r.erp.series['2025']) / r.erp.series['2001'], 1)
    const mx = Object.fromEntries(data.development.matrix.industries.map(m => [m.id, m])), pp = (id: string) => `${mx[id].relGrowth >= 0 ? '+' : '−'}${n(Math.abs(mx[id].relGrowth), 1)} pp`
    const sg = data.development.matrix.industries.filter(m => m.quadrant === 'specialised-growing').sort((a, b) => b.employment - a.employment)
    const proj = data.development.projections.LGA37310, list = (xs: string[]) => new Intl.ListFormat(lang === 'en' ? 'en-AU' : 'es', { type: 'conjunction' }).format(xs)
    return {
      agRLQ: n(ind.A.residentLQ, 2), utRLQ: n(ind.D.residentLQ, 2), miRLQ: n(ind.B.residentLQ, 2), gN: pp('N'), gD: pp('D'), gF: pp('F'), gB: pp('B'), gE: pp('E'),
      nSG: String(sg.length), listSG: list(sg.map(m => t.story.ind[m.id as keyof typeof t.story.ind].toLowerCase())), small: n(data.development.matrix.smallThreshold),
      pLow: n(proj.low['2046']), pMed: n(proj.medium['2046']), pHigh: n(proj.high['2046']), erp2021: n(wd.erp.series['2021']),
      scroll: '', qldArea: n(q.erp.area / 1e6, 2), area: n(data.geography.area), meshPop: n(data.mesh.population), resPct: pct(cats.Residential), ppPct: pct(cats['Primary Production']),
      ageDots: n(ageDots), ageTotal: n(ages), medAge: String(wd.medianAge), dep: n(wd.dependency, 1), qdep: n(q.dependency, 1),
      erp2001: n(wd.erp.series['2001']), erp2025: n(wd.erp.series['2025']), idxWd: idx(wd), idxQ: idx(q),
      jobs: n(jobs), notStated: n(wd.workplaceTotal - jobs), agJobs: n(ind.A.workplace), agShare: n((100 * ind.A.workplace) / jobs, 1),
      agQShare: n((100 * q.industries.find(i => i.id === 'A')!.workplace) / qJobs, 1), agLQ: n(ind.A.workplaceLQ, 2), utLQ: n(ind.D.workplaceLQ, 2), miLQ: n(ind.B.workplaceLQ, 2),
      obs: signed(ss('change')), state: signed(ss('state')), mix: signed(ss('mix')), resid: signed(ss('competitive')),
      rConst: signed(ind.E.shiftShare.competitive), rHealth: signed(ind.Q.shiftShare.competitive),
      incLow: n(sa2.Tara?.income ?? 0), incHigh: n(sa2.Chinchilla?.income ?? 0), unHigh: n(sa2.Tara?.unemployment ?? 0, 1), unLow: n(sa2['Miles - Wandoan']?.unemployment ?? 0, 1),
      taraDec: String(sa2.Tara?.decileAus ?? ''), taraIrsd: n(sa2.Tara?.irsd ?? 0), wdDec: String(wd.seifa?.decileAus ?? ''), wdDecQ: String(wd.seifa?.decileQld ?? ''),
      projN: String(data.projects.length), mix_status: t.statusMix(counts),
      ...councilValues(data, lang),
    }
  }, [data, t, lang])

  const legend: Partial<Record<string, ReactNode>> = !data ? {} : {
    dots: <p><span className="lg-dot" />{t.story.legend.dots}</p>,
    landuse: <ul>{([['Residential', 'res'], ['Primary Production', 'pp'], ['Other', 'oth']] as const).map(([k, c]) => { const v = k === 'Other' ? data.mesh.population - data.mesh.byCategory.Residential - data.mesh.byCategory['Primary Production'] : data.mesh.byCategory[k]
      return <li key={k}><span className={`lg-dot ${c}`} />{t.atlas.legendCats[k]} · <b>{n(v)}</b> ({n((100 * v) / data.mesh.population, 1)}%)</li> })}</ul>,
    income: <Classes title={t.story.legend.income} colors={LEGEND_COLORS.income} labels={[`< ${n(1100)}`, `${n(1100)}–${n(1300)}`, `${n(1300)}–${n(1500)}`, `≥ ${n(1500)}`]} />,
    unemployment: <Classes title={t.story.legend.unemployment} colors={LEGEND_COLORS.warm} labels={[`< ${n(3)}%`, `${n(3)}–${n(4)}%`, `${n(4)}–${n(6)}%`, `≥ ${n(6)}%`]} />,
    visitor: <ul><li><span className="lg-dot vis-event" />{strategyText[lang].c.visitorLegend[0]}</li><li><span className="lg-dot vis-vic" />{strategyText[lang].c.visitorLegend[1]}</li><li><span className="lg-dot vis-dest" />{strategyText[lang].c.visitorLegend[2]}</li></ul>,
    seifa: <Classes title={t.story.legend.seifa} colors={[...LEGEND_COLORS.warm].reverse()} labels={['D1', 'D2', 'D3–4', 'D5+']} />,
  }
  const key = STEPS[active].key
  const chapterNo = (c: string) => String(CHAPTERS.indexOf(c as typeof CHAPTERS[number]) + 1).padStart(2, '0')
  const tables = useTables(data, lang)

  return <section className="story" ref={root} aria-label={t.story.mapLabel}>
    <div className="story-stage">
      <Boundary fallback={<p className="map-error">{t.story.mapError}</p>}>
        {data && mapOn && <Suspense fallback={null}><MapStage story={story} lang={lang} bridge={bridge} places={data.council.places} /></Suspense>}
      </Boundary>
      {data && <ChartStage data={data} lang={lang} story={story} bridge={bridge} />}
      <div className="stage-tint" ref={tint} aria-hidden="true" />
      {/* Legends stay mounted and cross-fade, so a step change never pops one in or out. */}
      {Object.entries(legend).map(([k, node]) => <div key={k} className={`map-legend ${k === key ? 'is-on' : ''}`} aria-hidden={k !== key} aria-live={k === key ? 'polite' : undefined}>{node}</div>)}
    </div>
    <div className="story-steps">
      {(data ? STEPS : STEPS.slice(0, 1)).map((s, k) => {
        const [title, text] = t.story.steps[s.key](d ? { ...d, mix: s.key === 'status' ? d.mix_status : d.mix } : { scroll: '' })
        const first = 'id' in s
        if (s.key === 'opening') return <article key={s.key} data-step data-chapter="territory" id="top" className="story-step step-opening">
          <div className="opening" ref={opening}>
            <p className="kicker light">{t.edition}</p>
            <h1>{t.title}<em>{t.subtitle}</em></h1>
            <p className="hero-dek">{text}</p>
            <p className="byline"><b>{config.author}</b> · {t.authorRole} · {t.updated} {new Date('2026-12-04T12:00:00+10:00').toLocaleDateString(lang === 'en' ? 'en-AU' : 'es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <div className="hero-actions"><a className="button primary" href="#observatory">{t.explore}</a><a className="text-link light" href="/brief">{t.brief}</a><a className="text-link light" href="#methodology">{t.method}</a></div>
            <p className="scroll-cue" aria-hidden="true"><span>{t.scroll}</span><i /></p>
          </div>
        </article>
        return <StepCard key={s.key} chapter={s.chapter} id={first ? (s as { id: string }).id : undefined} active={active === k}
          kicker={first ? t.story.toc[s.chapter as keyof typeof t.story.toc] : undefined} number={chapterNo(s.chapter)} title={title} text={text} table={tables[s.key]} dataLabel={t.story.dataLabel} />
      })}
    </div>
  </section>
}

/** A narrative card. Memoised: when the active step changes only the two affected cards re-render. */
const StepCard = memo(function StepCard({ chapter, id, active, kicker, number, title, text, table, dataLabel }: { chapter: string; id?: string; active: boolean; kicker?: string; number: string; title: string; text: string; table?: ReactNode; dataLabel: string }) {
  return <article data-step data-chapter={chapter} id={id} className={`story-step ${active ? 'is-active' : ''}`}>
    <div className="step-card">
      {kicker && <p className="kicker"><span className="kicker-n">{number}</span>{kicker}</p>}
      {kicker ? <h2>{title}</h2> : <h3>{title}</h3>}
      <p>{text}</p>
      {table && <details className="data-table"><summary>{dataLabel}</summary><div className="table-scroll">{table}</div></details>}
    </div>
  </article>
})

// White text only on dark swatches (relative luminance below 0.45).

function Classes({ title, colors, labels }: { title: string; colors: string[]; labels: string[] }) {
  return <><p className="lg-title">{title}</p><div className="lg-classes">{colors.map((c, i) => <span key={c} style={{ borderTopColor: c }}>{labels[i]}</span>)}</div></>
}

/** Text equivalents of the canvas scenes (screen readers, no-WebGL, and anyone who wants the numbers). */
function useTables(data: Data | null, lang: Language) {
  return useMemo(() => {
    if (!data) return {} as Record<string, ReactNode>
    const t = translations[lang], n = (v: number, d = 0) => fmtNum(lang, v, d), wd = data.regions.find(r => r.code === config.code)!
    const T = ({ head, rows }: { head: string[]; rows: (string | number)[][] }) => <table><thead><tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j}>{c}</td> : <th key={j} scope="row">{c}</th>))}</tr>)}</tbody></table>
    const ind = (id: string) => t.story.ind[id as keyof typeof t.story.ind]
    return {
      pyramid: <T head={[t.age, t.male, t.female]} rows={wd.age.map(a => [a.age, n(a.male), n(a.female)])} />,
      erp: <T head={[t.year, t.erpLine]} rows={Object.entries(wd.erp.series).map(([y, v]) => [y, n(v)])} />,
      bars: <T head={[t.industryLabel, t.workplace]} rows={[...wd.industries].sort((a, b) => b.workplace - a.workplace).map(s => [ind(s.id), n(s.workplace)])} />,
      lq: <T head={[t.industryLabel, 'LQ']} rows={[...wd.industries].sort((a, b) => b.workplaceLQ - a.workplaceLQ).map(s => [ind(s.id), n(s.workplaceLQ, 2)])} />,
      residual: <T head={[t.industryLabel, t.competitive]} rows={wd.industries.map(s => [ind(s.id), n(s.shiftShare.competitive)])} />,
      quadrants: <T head={[t.industryLabel, 'LQ', t.story.c.growthWd, t.story.c.growthQ, t.story.c.gap, t.story.c.employed2021]} rows={[...data.development.matrix.industries].sort((a, b) => b.relGrowth - a.relGrowth).map(m => [ind(m.id), n(m.lq, 2), `${n(m.growth, 1)}%`, `${n(m.qldGrowth, 1)}%`, `${m.relGrowth >= 0 ? '+' : '−'}${n(Math.abs(m.relGrowth), 1)}`, n(m.employment) + (m.small ? ' ◌' : '')])} />,
      outlook: <T head={[t.year, t.story.c.series.low, t.story.c.series.medium, t.story.c.series.high]} rows={Object.keys(data.development.projections.LGA37310.medium).map(y => [y, ...(['low', 'medium', 'high'] as const).map(k => n(data.development.projections.LGA37310[k][y]))])} />,
      status: <T head={[t.projectLabel, t.investment, 'Status']} rows={data.projects.map(p => [p.name, `A$${n(p.valueMillionAUD)}m`, t.status[p.status]])} />,
      ...councilTables(data, lang, T),
    } as Record<string, ReactNode>
  }, [data, lang])
}

/** Values for the Council-strategy steps; every figure comes from strategy-tracker.json. */
function councilValues(data: Data, lang: Language): Record<string, string> {
  const co = data.council, n = (v: number, d = 0) => fmtNum(lang, v, d), T = Object.fromEntries(co.targets.map(x => [x.id, x]))
  const rec = Object.fromEntries(co.reconciliation.industries.map(r => [r.id, r])), tt = Object.fromEntries(co.tourism.targets.map(x => [x.id, x]))
  const count = (s: string) => String(co.targets.filter(x => x.status === s).length), erp = T.erp, ap = Object.entries(co.approvals)
  const lqv: Record<string, string> = {}
  for (const id of ['A', 'B', 'C', 'D', 'E']) { lqv['s' + id] = n(rec[id].strategyLQ, 2); lqv['c' + id] = n(rec[id].censusLQ, 2); lqv['s' + id + 'j'] = n(rec[id].strategyJobs); lqv['c' + id + 'j'] = n(rec[id].censusJobs) }
  return { ...lqv, vics: String(co.places.filter(p => p.vic).length), visitors: n(co.tourism.snapshot.visitors), events: n(tt.events.base), atdw: n(tt.atdw.base), atdwNow: n(tt.atdw.reported ?? 0),
    jobs: n(co.challenges.jobs as number), employed: n(co.challenges.employed as number),
    vision: co.vision[lang], nTargets: String(co.targets.length), nQual: String(co.qualitative.length), nComparable: count('comparable'), nProxy: count('proxy'), nAwait: count('awaiting'),
    nNot: count('not-comparable'), nNa: String(co.targets.filter(x => x.status === 'unavailable' || x.status === 'council').length),
    ps: n(co.census.wd.postschool, 1), psQ: n(co.census.qld.postschool, 1), psGap: n(50 - co.census.wd.postschool, 1), pa: n(co.census.wd.participation, 1), paQ: n(co.census.qld.participation, 1),
    erpCagr: n(erp.cagr!, 2), erpLatest: n(erp.latest!.value), erpYear: erp.path!.year, erpGap: n(Math.abs(erp.gap!.value)), bizCagr: n(T.business.cagr!, 1), salmCagr: n(T.labourforce.proxy!.cagr, 1),
    base: n(co.approvals['2021–22'], 1), prev: n(ap[ap.length - 2][1], 1), prevFy: ap[ap.length - 2][0], latest: n(ap[ap.length - 1][1], 1), latestFy: ap[ap.length - 1][0],
    unitsBase: n(co.approvalsUnits['2021–22']), unitsLatest: n(co.approvalsUnits[ap[ap.length - 1][0]]), newBase: n(co.approvalsNew['2021–22'], 1), newLatest: n(co.approvalsNew[ap[ap.length - 1][0]], 1),
    altBase: n(co.approvals['2021–22'] - co.approvalsNew['2021–22'], 1), altLatest: n(ap[ap.length - 1][1] - co.approvalsNew[ap[ap.length - 1][0]], 1) }
}

type Tbl = (p: { head: string[]; rows: (string | number)[][] }) => ReactNode
function councilTables(data: Data, lang: Language, T: Tbl): Record<string, ReactNode> {
  const co = data.council, st = strategyText[lang], t = translations[lang], n = (v: number, d = 0) => fmtNum(lang, v, d)
  const ind = (id: string) => t.story.ind[id as keyof typeof t.story.ind]
  return {
    lqCouncil: <T head={[t.industryLabel, ...st.c.lqHead]} rows={co.reconciliation.industries.map(r => [ind(r.id), n(r.strategyLQ, 2), n(r.censusLQ, 2), n(r.residentLQ, 2), n(r.strategyJobs), n(r.censusJobs)])} />,
    visitorTargets: <T head={['', st.c.baseline, st.c.target, st.c.reported]} rows={co.tourism.targets.map(x => [lang === 'en' ? x.en : x.es, n(x.base), n(x.target), x.reported ? n(x.reported) : x.comparability ? st.c.breakNote : '—'])} />,
    approvals: <T head={[t.year, 'A$m', st.c.newWork, st.c.units]} rows={Object.entries(co.approvals).map(([k, v]) => [k, n(v, 1), n(co.approvalsNew[k], 1), n(co.approvalsUnits[k])])} />,
    growthPaths: <T head={[t.year, st.c.erp, st.c.salm]} rows={co.targets.find(x => x.id === 'erp')!.trend!.map(([y, v]) => [y, n(v), n(co.targets.find(x => x.id === 'labourforce')!.proxy!.series.find(s => s[0] === y)?.[1] ?? NaN)])} />,
    scorecard: <T head={[st.ui.head[0], st.ui.head[1], st.ui.head[3], st.ui.head[4], st.ui.head[6]]} rows={co.targets.map(x => [lang === 'en' ? x.en : x.es, lang === 'en' ? x.baselineEn : x.baselineEs, x.latest ? `${x.latest.unit === 'A$m' ? 'A$' : ''}${n(x.latest.value, x.latest.value % 1 ? 1 : 0)}${x.latest.unit === 'A$m' ? 'm' : x.latest.unit ?? ''} (${x.latest.period})` : st.ui.unavailable, lang === 'en' ? x.targetEn : x.targetEs, st.c.status[x.status]])} />,
  }
}
