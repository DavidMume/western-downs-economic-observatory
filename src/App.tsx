import { lazy, Suspense, useEffect, useState } from 'react'
import scrollama from 'scrollama'
import type { Data, Geo, Language } from './types'
import { translations } from './i18n/translations'
import { region as config } from './config/region'
import { socialScale, statusStyle, type SocialKey } from './config/design'
import { Figure, HeroDots, PopulationChart, Pyramid, Dumbbell, LqLollipop, HhiStrip, Waterfall, ResidualBars, CompareStrips, fmtNum } from './charts/Charts'
import Observatory from './dashboard/Observatory'
import { Header, ChapterHead, Takeaways, Share, Footer, useActiveChapter, useReveal, Boundary } from './components/Editorial'

// MapLibre (~1 MB) loads only when the atlas approaches the viewport.
const AtlasMap = lazy(() => import('./maps/AtlasMap'))
const ATLAS_IDS: Record<number, string> = { 0: 'territory', 4: 'settlement', 6: 'social' }
const ATLAS_HEAD: Record<number, number> = { 0: 0, 4: 1, 6: 2 }
const DATE = new Date('2026-12-01T12:00:00+10:00')

function App() {
  const [lang, setLang] = useState<Language>(() => { try { return localStorage.getItem('wd-language') === 'es' ? 'es' : 'en' } catch { return 'en' } })
  const [data, setData] = useState<Data | null>(null), [geo, setGeo] = useState<Geo | null>(null), [dots, setDots] = useState<Geo | null>(null), [error, setError] = useState(false)
  const [step, setStep] = useState(0), [layer, setLayer] = useState<SocialKey>('income'), [mapOn, setMapOn] = useState(false)
  const t = translations[lang], n = (v: number, d = 0) => fmtNum(lang, v, d), locale = lang === 'en' ? 'en-AU' : 'es-CO'
  const active = useActiveChapter(!!data); useReveal(!!data)

  useEffect(() => { document.documentElement.lang = lang === 'en' ? 'en-AU' : 'es'; document.title = `Western Downs: ${t.subtitle}`; try { localStorage.setItem('wd-language', lang) } catch { /* storage optional */ } }, [lang, t.subtitle])
  useEffect(() => {
    const c = new AbortController(), get = (u: string) => fetch(u, { signal: c.signal }).then(r => { if (!r.ok) throw Error(u); return r.json() })
    Promise.all([get('/data/observatory.json'), get('/data/regions.geojson')]).then(([d, g]) => { setData(d); setGeo(g); get('/data/population-dots.geojson').then(setDots).catch(() => {}) }).catch(e => { if (e.name !== 'AbortError') setError(true) })
    return () => c.abort()
  }, [])
  // Sections render after data arrive, so honour #anchors once they exist.
  // Jump instantly, then again once web fonts have loaded and shifted the layout.
  useEffect(() => {
    if (!data || !location.hash) return
    const id = decodeURIComponent(location.hash.slice(1)); if (['territory', 'settlement', 'social'].includes(id)) setMapOn(true)
    const go = () => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
    requestAnimationFrame(go); document.fonts?.ready.then(() => requestAnimationFrame(go))
  }, [data])
  useEffect(() => {
    if (!data) return
    const s = scrollama(); s.setup({ step: '.atlas-step', offset: 0.62 }).onStepEnter(({ index }) => setStep(index))
    const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setMapOn(true); near.disconnect() } }, { rootMargin: '600px' })
    const atlas = document.getElementById('atlas'); if (atlas) near.observe(atlas)
    const r = () => s.resize(); addEventListener('resize', r)
    return () => { removeEventListener('resize', r); s.destroy(); near.disconnect() }
  }, [data])

  if (!data) return <main className="loading"><p>{error ? t.error : t.loading}</p><a href={config.github}>GitHub</a></main>

  const wd = data.regions.find(r => r.code === config.code)!, q = data.regions.find(r => r.code === '3')!, ch = t.chapters
  const ss = (k: 'state' | 'mix' | 'competitive' | 'change') => wd.industries.reduce((s, i) => s + i.shiftShare[k], 0)
  const signed = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + n(Math.abs(v))
  const ind = Object.fromEntries(wd.industries.map(i => [i.id, i]))
  const cats = data.mesh.byCategory, pct = (v: number) => n(100 * v / data.mesh.population, 1)
  const otherCats = data.mesh.population - cats.Residential - cats['Primary Production']
  const values = data.projects.map(p => p.valueMillionAUD as number), statusCount = Object.fromEntries(t.statusOrder.map(s => [s, data.projects.filter(p => p.status === s).length]))
  const done = (statusCount.Complete || 0) + (statusCount['Recently completed'] || 0)
  const titles = Object.fromEntries([...ch.map(c => [c.id, c.kicker]), ['observatory', t.dashboard], ['methodology', t.methodologyKicker]])
  const src = (label: string, href = config.source) => <><a href={href}>{label}</a> · {t.updated} {DATE.toLocaleDateString(locale)}</>
  const s6 = socialScale[layer], unitFmt = (v: number) => s6.unit === 'aud' ? `A$${n(v)}` : `${n(v)}%`
  const share = <Share lang={lang} url={config.site} title={`Western Downs: ${t.subtitle}`} />

  return <>
    <a className="skip" href="#content">{t.skip}</a>
    <Header lang={lang} setLang={setLang} active={active} titles={titles} />
    <main id="content">
      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="kicker light">{t.edition}</p>
          <h1>{t.title}<em>{t.subtitle}</em></h1>
          <p className="hero-dek">{t.dek}</p>
          <p className="byline"><b>{config.author}</b> · {t.authorRole}<br /><span>{t.updated} {DATE.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}</span></p>
          <div className="hero-actions"><a className="button primary" href="#observatory">{t.explore}</a><a className="text-link light" href="/brief">{t.brief}</a><a className="text-link light" href="#methodology">{t.method}</a></div>
        </div>
        <figure className="hero-figure"><HeroDots boundary={geo} dots={dots} /><figcaption>{t.heroMapNote}</figcaption></figure>
        <a className="scroll-cue" href="#findings"><span>{t.scroll}</span><i aria-hidden="true" /></a>
      </section>

      <section className="findings" id="findings">
        <div className="findings-inner">
          <p className="kicker">{t.keyKicker}</p><h2 className="reveal">{t.keyTitle}</h2>
          <ol className="findings-list">
            {[[n(wd.erp.erp2025), t.key[0](n(wd.erp.erp2025), n(wd.erp.changePct, 1), n(q.erp.changePct, 1))],
              [`${pct(cats.Residential)}%`, t.key[1](pct(cats.Residential), pct(cats['Primary Production']))],
              [`${n(ind.A.workplaceLQ, 2)}×`, t.key[2](n(ind.A.workplaceLQ, 2))],
              [signed(ss('change')), t.key[3](signed(ss('change')), signed(ss('state') + ss('mix')))],
              [`${done}/${values.length}`, t.key[4](n(Math.min(...values)), n(Math.max(...values)), String(done), String(values.length))]].map(([big, text], i) =>
              <li key={i} className="reveal"><span className="finding-n">{String(i + 1).padStart(2, '0')}</span><strong>{big}</strong><p>{text}</p></li>)}
          </ol>
          {share}
        </div>
      </section>

      <section className="atlas" id="atlas" aria-label={t.atlas.region}>
        <div className="atlas-sticky">
          {mapOn ? <Boundary fallback={<div className="atlas-map"><p className="map-error">{t.atlas.mapError}</p></div>}><Suspense fallback={<div className="atlas-map" />}><AtlasMap step={step} lang={lang} layer={layer} /></Suspense></Boundary> : <div className="atlas-map" />}
          <div className="map-legend" aria-live="polite">
            {step === 4 && <p><span className="lg-dot" />{t.atlas.legendDots}</p>}
            {step === 5 && <ul>{([['Residential', cats.Residential, 'res'], ['Primary Production', cats['Primary Production'], 'pp'], ['Other', otherCats, 'oth']] as const).map(([k, v, c]) => <li key={k}><span className={`lg-dot ${c}`} />{t.atlas.legendCats[k]} · <b>{n(v)}</b> ({pct(v)}%)</li>)}</ul>}
            {step === 6 && <><p className="lg-title">{t[layer]} · 2021</p><div className="lg-classes">{s6.colors.map((c, i) => <span key={c} style={{ background: c, color: i > 1 ? '#fff' : undefined }}>{i === 0 ? `< ${unitFmt(s6.breaks[0])}` : i === 3 ? `≥ ${unitFmt(s6.breaks[2])}` : `${unitFmt(s6.breaks[i - 1])}–${unitFmt(s6.breaks[i])}`}</span>)}</div><p className="lg-note">{t.atlas.dalbyNote}</p></>}
            <p className="map-source">{t.atlas.mapSource}</p>
          </div>
        </div>
        <div className="atlas-steps">{t.atlas.steps.map(([title, text], i) => <article key={i} className={`atlas-step ${step === i ? 'is-active' : ''}`} id={ATLAS_IDS[i]}>
          <div className="step-card">
            {i in ATLAS_HEAD && <><p className="kicker"><span className="kicker-n">{String(ATLAS_HEAD[i] + 1).padStart(2, '0')}</span>{ch[ATLAS_HEAD[i]].kicker}</p><h2>{ch[ATLAS_HEAD[i]].question}</h2></>}
            {!(i in ATLAS_HEAD && ch[ATLAS_HEAD[i]].kicker === title) && <h3>{title}</h3>}<p>{text}</p>
            {i === 6 && <label className="inline-select">{t.atlas.layer}<select value={layer} onChange={e => setLayer(e.target.value as SocialKey)}>{(['income', 'rent', 'participation', 'unemployment'] as SocialKey[]).map(k => <option key={k} value={k}>{t[k]}</option>)}</select></label>}
          </div>
        </article>)}</div>
      </section>

      <section className="chapter tone-ivory" id="demography">
        <ChapterHead n={4} ch={ch[3]} lang={lang} />
        <div className="grid-2">
          <Figure title={t.erpLine} source={<>{src('ABS Regional population 2024–25', config.erpSource)} · ABS TSP T01</>} table={{ label: t.viewData, head: [lang === 'en' ? 'Year' : 'Año', t.erpLine, t.censusCount], rows: Object.entries(wd.erp.series).map(([y, v]) => { const c = wd.history.find(h => h.year === +y); return [y, n(v), c ? n(c.population) : '—'] }) }}><PopulationChart region={wd} lang={lang} /></Figure>
          <Figure title={t.pyramidTitle} note={t.pyramidNote} source={src('ABS GCP G04 · 2021')}><Pyramid region={wd} state={q} lang={lang} /></Figure>
        </div>
        <div className="metric-row reveal">
          <div className="metric"><span>{t.erp}</span><strong>{n(wd.erp.erp2025)}</strong><small>{signed(wd.erp.change)} · {n(wd.erp.changePct, 1)}% · 2024–25</small></div>
          <div className="metric"><span>{t.censusCount} · 2021</span><strong>{n(wd.population)}</strong><small>+{n(wd.populationGrowth, 1)}% · 2011–2021</small></div>
          <div className="metric"><span>{t.dependency}</span><strong>{n(wd.dependency, 1)}</strong><small>{t.dependencyNote(n(wd.dependency, 1), n(q.dependency, 1), String(wd.medianAge), String(q.medianAge))}</small></div>
        </div>
        <Takeaways ch={ch[3]} lang={lang} finding={ch[3].finding(n(wd.erp.erp2025), n(wd.erp.changePct, 1), signed(wd.erp.naturalIncrease), n(Math.abs(wd.erp.netInternal)), signed(wd.erp.netOverseas))} />
      </section>

      <section className="chapter tone-paper" id="economy">
        <ChapterHead n={5} ch={ch[4]} lang={lang} />
        <Figure className="wide" title={t.dumbbellTitle} note={t.classified} source={src('ABS GCP G54 · WPP W09 · 2021')} table={{ label: t.viewData, head: [lang === 'en' ? 'Industry' : 'Industria', t.resident, t.workplace], rows: wd.industries.map(s => [lang === 'en' ? s.name : s.es, n(s.resident), n(s.workplace)]) }}><Dumbbell region={wd} lang={lang} /></Figure>
        <Figure className="wide" title={t.compareTitle} note={t.rateDefinition} source={src('ABS GCP G43 · 2021; ABS Regional population 2024–25')}>
          <CompareStrips regions={data.regions} lang={lang} focus={config.code} metrics={[
            { key: 'participation', label: t.participation, get: r => r.participation, unit: 'pct' },
            { key: 'unemployment', label: t.unemployment, get: r => r.unemployment, unit: 'pct' },
            { key: 'erp', label: `${t.erpLine} · 2024–25`, get: r => r.erp.changePct, unit: 'pct' },
          ]} />
        </Figure>
        <Takeaways ch={ch[4]} lang={lang} finding={ch[4].finding(n(wd.workplaceTotal), n(wd.employed), n(ind.B.workplace), n(ind.B.resident))} />
      </section>

      <section className="chapter tone-ivory" id="specialisation">
        <ChapterHead n={6} ch={ch[5]} lang={lang} />
        <div className="grid-2 wide-left">
          <Figure title={t.lqTitle} note={t.lqNote} source={src('ABS WPP W09 · 2021 · Western Downs / Queensland')} table={{ label: t.viewData, head: [lang === 'en' ? 'Industry' : 'Industria', `LQ · ${t.workplace}`, `LQ · ${t.resident}`], rows: wd.industries.map(s => [lang === 'en' ? s.name : s.es, n(s.workplaceLQ, 2), n(s.residentLQ, 2)]) }}><LqLollipop region={wd} lang={lang} /></Figure>
          <Figure title={t.hhi} note={t.hhiNote} source={src('ABS WPP W09 · 2021')}><HhiStrip regions={data.regions} lang={lang} focus={config.code} /><div className="formula">LQ = (eᵢ / e) ÷ (Eᵢ / E)<br />HHI = Σ sᵢ²</div></Figure>
        </div>
        <Takeaways ch={ch[5]} lang={lang} finding={ch[5].finding(n(ind.A.workplaceLQ, 2), n(ind.D.workplaceLQ, 2), n(ind.B.workplaceLQ, 2))} />
      </section>

      <section className="chapter tone-dark" id="change">
        <ChapterHead n={7} ch={ch[6]} lang={lang} />
        <div className="grid-2">
          <Figure title={t.waterfallTitle} note={t.axisNote} source={src('ABS TSP T34 · 2011–2021 · Western Downs / Queensland')}><Waterfall region={wd} lang={lang} /></Figure>
          <Figure title={t.residualTitle} source={src('ABS TSP T34 · 2011–2021')}><ResidualBars region={wd} lang={lang} /></Figure>
        </div>
        <Takeaways ch={ch[6]} lang={lang} finding={ch[6].finding(signed(ss('change')), signed(ss('state')), signed(ss('mix')), signed(ss('competitive')))} />
      </section>

      <section className="chapter tone-paper" id="investment">
        <ChapterHead n={8} ch={ch[7]} lang={lang} />
        <div className="lanes">{t.statusOrder.map(s => <div className="lane reveal" key={s}>
          <p className="lane-head" style={{ color: statusStyle[s].color }}><span aria-hidden="true">{statusStyle[s].glyph}</span> {t.status[s]} <b>{statusCount[s] || 0}</b></p>
          {data.projects.filter(p => p.status === s).map(p => <article className="project" key={p.name}>
            <h3>{p.name}</h3><p className="project-meta">{p.location} · {t.industry[p.industry]}</p>
            <div className="value-bar"><i style={{ width: `${(p.valueMillionAUD / Math.max(...values)) * 100}%`, background: statusStyle[s].color }} /></div>
            <p className="project-value"><strong>A${n(p.valueMillionAUD)}m</strong> <small>{t.investment}</small></p>
            <a className="source-link" href={`${p.source}#page=${p.page}`}>{t.viewSource} · Development Status Report 2026, p. {p.page}</a>
          </article>)}
        </div>)}</div>
        <p className="note">{t.notSummed}</p>
        <Takeaways ch={ch[7]} lang={lang} finding={ch[7].finding(String(values.length), n(Math.min(...values)), n(Math.max(...values)), t.statusMix(statusCount))} />
      </section>

      <section className="chapter tone-ivory" id="challenges">
        <ChapterHead n={9} ch={ch[8]} lang={lang} />
        <Figure className="wide" title={t.compareTitle} note={t.housingNote} source={src('ABS GCP G02 · 2021')}>
          <CompareStrips regions={data.regions} lang={lang} focus={config.code} metrics={[
            { key: 'income', label: t.income, get: r => r.income, unit: 'aud' },
            { key: 'rent', label: t.rent, get: r => r.rent, unit: 'aud' },
          ]} />
        </Figure>
        <blockquote className="pull-quote reveal"><p>“{t.quote}”</p><cite><a href={data.sources.find(s => s.id === 'workforce.pdf')?.original_url + '#page=4'}>{t.quoteSource}</a></cite></blockquote>
        <Takeaways ch={ch[8]} lang={lang} finding={ch[8].finding(n(wd.income), n(wd.rent), n(q.income), n(q.rent))} />
      </section>

      <section className="chapter tone-paper" id="opportunities">
        <ChapterHead n={10} ch={ch[9]} lang={lang} />
        <div className="opps">{t.opp.map((o, i) => <article className="opp reveal" key={o.title}><p className="opp-n">{String.fromCharCode(65 + i)}</p><h3>{o.title}</h3>
          <dl>{[o.evidence, o.mechanism, o.opportunity, o.risk, o.next].map((v, j) => <div key={j}><dt>{t.chain[j]}</dt><dd>{v}</dd></div>)}</dl></article>)}</div>
        <div className="strategy reveal"><h3>{t.strategyTitle}</h3><p className="note">{t.strategyNote}</p>
          <div className="table-scroll"><table><thead><tr><th scope="col">{t.official}</th><th scope="col">{t.indicator}</th><th scope="col">{t.opportunity}</th></tr></thead>
            <tbody>{data.strategy.map((p, i) => <tr key={p.pillar}><th scope="row">{lang === 'en' ? p.pillar : p.es}<a href={`${p.source}#page=5`}>WDRC 2023–2028 · p. 5</a></th><td>{t.pillarIndicators[i]}</td><td>{lang === 'en' ? p.opportunity : p.opportunityEs}</td></tr>)}</tbody></table></div>
        </div>
        <div className="brief-cta reveal"><div><p className="kicker">{t.brief}</p><p>Western Downs Regional Economic Development — Independent Economic Intelligence Brief</p></div><div className="cta-links"><a className="button primary" href="/brief">{t.brief}</a><a className="text-link" href="/western-downs-economic-intelligence-brief.pdf">{t.briefPdf}</a></div></div>
      </section>

      <Observatory data={data} geo={geo} lang={lang} />

      <section className="chapter tone-ivory methodology" id="methodology">
        <header className="chapter-head"><p className="kicker">{t.methodologyKicker}</p><h2>{t.methodologyTitle}</h2><p className="lede">{t.methodologyText}</p></header>
        <div className="method-grid">{t.methods.map(([title, body]) => <details key={title}><summary>{title}</summary><p>{body}</p></details>)}</div>
        <div className="link-row"><a href={`${config.github}/blob/main/docs/METHODOLOGY.md`}>{t.fullMethods}</a><a href={`${config.github}/blob/main/docs/CLAIM_AUDIT.csv`}>{t.claimAudit}</a><a href="/brief">{t.brief}</a><a href="/data/sources.json" download>{t.downloadSources}</a></div>
        <h3>{t.sources}</h3>
        <ul className="source-list">{data.sources.map(s => <li key={s.id}><a href={s.original_url}>{s.institution} · {s.name}</a><small>{s.reference_period} · {s.license}</small></li>)}</ul>
        <div className="about"><h3>{t.aboutTitle}</h3><p>{t.aboutText}</p><p><a href={config.portfolio}>{t.portfolio}</a> · <a href={config.github}>GitHub</a></p>{share}</div>
      </section>
    </main>
    <Footer lang={lang} />
  </>
}
export default App
