import { useState } from 'react'
import type { Data, Language } from '../types'
import { strategyText } from '../i18n/strategy'
import { fmtNum } from '../charts/Charts'

/** Tracking Western Downs 2028: the full register (each target's baseline, latest comparable observation, gap, limits),
 *  the qualitative aims and the reconciliation of the strategy's 2021 snapshot. Continues the "tracker" story chapter. */
export function TargetRegister({ data, lang }: { data: Data; lang: Language }) {
  const co = data.council, st = strategyText[lang], ui = st.ui, n = (v: number, d = 0) => fmtNum(lang, v, d), L = lang === 'en'
  const pillar = Object.fromEntries(co.pillars.map(p => [p.id, L ? p.en : p.es]))
  const doc = (k: string) => co.documents[k]
  // Integers as counts; published three-decimal values (GRP A$4.305bn) kept; everything else to one decimal.
  const val = (v: number) => n(v, Number.isInteger(v) ? 0 : Number.isInteger(v * 10) ? 1 : Number.isInteger(v * 1000) ? 3 : 1)
  return <section className="chapter tone-ivory register" id="tracker-register" data-chapter="tracker">
    <header className="chapter-head reveal"><p className="kicker">{ui.registerKicker}</p><h2>{ui.registerTitle}</h2><p className="lede">{ui.registerLede}</p></header>
    <div className="table-scroll register-table"><table>
      <thead><tr>{ui.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{co.targets.map(x => <tr key={x.id} className={`st-${x.status}`}>
        <th scope="row"><span className="reg-pillar">{pillar[x.pillar]}</span>{L ? x.en : x.es}</th>
        <td>{L ? x.baselineEn : x.baselineEs}<small><a href={`${doc('eds').url}#page=${x.page}`}>WDRC 2023–2028 · p. {x.page}</a> · {x.provider}</small></td>
        <td>{x.reproduced ? <>{val(x.reproduced.value)}{x.reproduced.qld !== undefined && <> · Qld {val(x.reproduced.qld)}</>}<small>{x.reproduced.source}</small></> : '—'}</td>
        <td>{x.latest ? <>{x.latest.unit === 'A$m' ? `A$${val(x.latest.value)}m` : `${val(x.latest.value)}${x.latest.unit ?? ''}`}<small>{x.latest.period} · {x.latest.source}</small></> : x.proxy ? <>{ui.unavailable}<small>{x.proxy.name}: {n(x.proxy.cagr, 1)}% / yr ({x.proxy.from}–{x.proxy.to})</small></> : ui.unavailable}
          {x.cagr !== undefined && <small>{n(x.cagr, 2)}% / yr</small>}</td>
        <td>{L ? x.targetEn : x.targetEs}</td>
        <td>{x.gap ? `${x.gap.value > 0 ? '+' : x.gap.value < 0 ? '−' : ''}${val(Math.abs(x.gap.value))} ${x.gap.unit}` : '—'}{x.gap && <small>{x.gap.at}</small>}</td>
        <td><b className="reg-status">{st.c.status[x.status]}</b><small>{st.notes[x.noteKey]}</small>
          {x.councilReported.map(c => <small key={c.quote} className="council-said">{ui.councilSays} “{c.quote}” (<a href={doc(c.doc).url}>{doc(c.doc).title}</a>) — {ui.independent} {ui.notVerified}.</small>)}</td>
      </tr>)}</tbody>
    </table></div>
    <h3 className="sub-head">{ui.qualTitle}</h3>
    <ul className="qual-list">{co.qualitative.map(q => <li key={q.id}><b>{pillar[q.pillar]}.</b> {L ? q.en : q.es}</li>)}</ul>
    <h3 className="sub-head">{ui.reconTitle}</h3>
    <div className="table-scroll"><table>
      <thead><tr>{ui.reconHead.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{co.reconciliation.headline.map(r => <tr key={r.id}><th scope="row">{ui.recon[r.id]}</th><td>{val(r.strategy)}</td><td>{r.open === null ? '—' : val(r.open)}</td><td>{r.openSource}</td><td>{ui.verdict[r.verdict]}</td></tr>)}</tbody>
    </table></div>
  </section>
}

const DEFAULTS = { attendees: 10000, nonLocal: 50, stay: 2, daily: 150, additionality: 50, retention: 60 }
type Inputs = typeof DEFAULTS
const LIMITS: Record<keyof Inputs, [number, number, number]> = { attendees: [0, 100000, 500], nonLocal: [0, 100, 1], stay: [1, 7, 0.5], daily: [0, 1000, 10], additionality: [0, 100, 1], retention: [0, 100, 1] }
/** The model, kept as a pure function so it can be tested. Every input is a hypothetical assumption. */
export function eventSpend(x: Inputs) {
  const gross = x.attendees * (x.nonLocal / 100) * x.stay * x.daily, additional = gross * (x.additionality / 100)
  return { gross, additional, retained: additional * (x.retention / 100) }
}

/** Opportunities and evaluation: event scenario tool, programme → indicator matrix, partners, events and value chains. */
export function Evaluation({ data, lang }: { data: Data; lang: Language }) {
  const co = data.council, st = strategyText[lang], ui = st.ui, L = lang === 'en', n = (v: number, d = 0) => fmtNum(lang, v, d)
  const [x, setX] = useState<Inputs>(DEFAULTS)
  const r = eventSpend(x), money = (v: number) => `A$${n(Math.round(v))}`
  const pillar = Object.fromEntries(co.pillars.map(p => [p.id, L ? p.en : p.es]))
  const place = Object.fromEntries(co.places.map(p => [p.id, p.name]))
  // Two-way sensitivity on the two assumptions that only a visitor survey can measure.
  const levels = [25, 50, 75], grid = levels.map(a => levels.map(nl => eventSpend({ ...x, additionality: a, nonLocal: nl }).retained)), gmax = Math.max(1, ...grid.flat())
  return <div className="evaluation">
    <section className="simulator reveal" id="event-simulator" aria-labelledby="sim-title">
      <p className="kicker">{ui.simKicker}</p><h3 id="sim-title">{ui.simTitle}</h3><p className="lede">{ui.simLede}</p>
      <div className="sim-grid">
        <form className="sim-inputs" onSubmit={e => e.preventDefault()}>
          {(Object.keys(DEFAULTS) as (keyof Inputs)[]).map(k => <label key={k}><span>{ui.inputs[k]} <em className="hypo">{ui.hypothetical}</em></span>
            <input type="range" min={LIMITS[k][0]} max={LIMITS[k][1]} step={LIMITS[k][2]} value={x[k]} onChange={e => setX({ ...x, [k]: +e.target.value })} aria-valuetext={n(x[k], k === 'stay' ? 1 : 0)} />
            <output>{n(x[k], k === 'stay' ? 1 : 0)}</output></label>)}
          <button type="button" className="text-link" onClick={() => setX(DEFAULTS)}>{L ? 'Reset assumptions' : 'Restablecer supuestos'}</button>
        </form>
        <div className="sim-out" aria-live="polite">
          <dl>{[[ui.outGross, r.gross], [ui.outAdd, r.additional], [ui.outLocal, r.retained]].map(([k, v]) => <div key={k as string}><dt>{k}</dt><dd>{money(v as number)}</dd></div>)}</dl>
          <dl className="not-est">{[ui.outNet, ui.outGrp, ui.outRoi].map(k => <div key={k}><dt>{k}</dt><dd>{ui.notEstimated}</dd></div>)}</dl>
          <p className="note">{ui.whyNot}</p><p className="formula">{ui.formula}</p>
          <h4>{ui.sensTitle}</h4>
          <div className="table-scroll"><table className="sens"><caption className="sr-only">{ui.sensTitle}</caption>
            <thead><tr><th scope="col">{ui.inputs.additionality} ↓ · {ui.inputs.nonLocal} →</th>{levels.map(l => <th key={l} scope="col">{l}%</th>)}</tr></thead>
            <tbody>{grid.map((row, a) => <tr key={a}><th scope="row">{levels[a]}%</th>{row.map((v, j) => <td key={j} style={{ background: `rgba(201, 164, 92, ${0.12 + (0.6 * v) / gmax})` }}>{money(v)}</td>)}</tr>)}</tbody>
          </table></div>
          <p className="note">{ui.sensNote}</p>
        </div>
      </div>
    </section>

    <section className="events-list reveal" aria-labelledby="ev-title">
      <h3 id="ev-title" className="sub-head">{ui.eventsTitle}</h3>
      <ul>{co.events.map(e => <li key={e.name}><b>{e.url ? <a href={e.url}>{e.name}</a> : e.name}</b> · {place[e.place]} · {L ? e.cadenceEn : e.cadenceEs}</li>)}</ul>
      <h3 className="sub-head">{ui.valueChain}</h3>
      <p className="chain-title">{st.chain.title}</p>
      <ul className="chain"><li className="doc">{st.chain.documented}</li><li className="hyp">{st.chain.hypothesis}</li><li className="stat">{st.chain.statistic}</li></ul>
    </section>

    <section className="programmes reveal" id="programmes" aria-labelledby="prog-title">
      <p className="kicker">{ui.progKicker}</p><h3 id="prog-title">{ui.progTitle}</h3><p className="lede">{ui.progLede}</p>
      <div className="table-scroll"><table>
        <thead><tr>{ui.progHead.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{co.programmes.map(p => <tr key={p.id}><th scope="row">{L ? p.en : p.es}<small><a href={co.documents[p.doc].url}>{co.documents[p.doc].title}</a></small></th><td>{pillar[p.pillar]}</td><td>{L ? p.objectiveEn : p.objectiveEs}</td>
          <td>{L ? p.indicatorEn : p.indicatorEs}</td><td>{ui.level[p.level]}</td><td>{L ? p.evaluationEn : p.evaluationEs}</td></tr>)}</tbody>
      </table></div>
      <p className="note">{ui.notFound} {co.notFound.join('; ')}.</p>
    </section>

    <section className="ecosystem reveal" id="ecosystem" aria-labelledby="eco-title">
      <p className="kicker">{ui.ecoKicker}</p><h3 id="eco-title">{ui.ecoTitle}</h3><p className="lede">{ui.ecoLede}</p>
      <div className="eco-grid">
        <div className="eco-core"><b>Western Downs Regional Council</b><span>{co.documents.eds.title}</span></div>
        {co.partners.map(p => <article key={p.id} className={`eco-node ${p.areas.length ? '' : 'unverified'}`}>
          <h4>{p.url ? <a href={p.url}>{L ? p.en : p.es}</a> : L ? p.en : p.es}</h4><p>{L ? p.roleEn : p.roleEs}</p>
          <p className="eco-areas">{p.areas.length ? p.areas.map(a => <span key={a}>{ui.areas[a]}</span>) : <span className="muted">{ui.unverified}</span>}</p>
          <small>{ui.source}: {p.verified}</small></article>)}
      </div>
    </section>
  </div>
}
