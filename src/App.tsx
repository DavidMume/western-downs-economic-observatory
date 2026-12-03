import { useEffect, useState } from 'react'
import type { Data, Geo, Language } from './types'
import { translations } from './i18n/translations'
import { region as config } from './config/region'
import { CompareStrips, Figure, fmtNum } from './charts/Charts'
import Observatory from './dashboard/Observatory'
import Story from './story/Story'
import Intelligence from './intelligence/Intelligence'
import HousingEvidence from './strategy/HousingEvidence'
import { TargetRegister, Evaluation } from './strategy/Strategy'
import { boot } from './boot'
import { CHAPTERS } from './story/scenes'
import { Header, ChapterHead, Takeaways, Share, Footer, useActiveChapter } from './components/Editorial'

const DATE = new Date('2026-12-04T12:00:00+10:00')

function App() {
  const [lang, setLang] = useState<Language>(() => { try { return localStorage.getItem('wd-language') === 'es' ? 'es' : 'en' } catch { return 'en' } })
  const [data, setData] = useState<Data | null>(null), [geo, setGeo] = useState<Geo | null>(null), [error, setError] = useState(false)
  const t = translations[lang], n = (v: number, d = 0) => fmtNum(lang, v, d), locale = lang === 'en' ? 'en-AU' : 'es-CO'
  const active = useActiveChapter(!!data)

  useEffect(() => { document.documentElement.lang = lang === 'en' ? 'en-AU' : 'es'; document.title = `Western Downs: ${t.subtitle}`; try { localStorage.setItem('wd-language', lang) } catch { /* storage optional */ } }, [lang, t.subtitle])
  useEffect(() => {
    // The story renders as soon as the audited data arrive; the observatory map geometry follows on its own.
    let live = true
    boot.data.then(d => live && setData(d), () => live && setError(true))
    boot.geo.then(g => live && setGeo(g), () => {})
    return () => { live = false }
  }, [])
  // Sections render after data arrive, so honour #anchors once they exist (again after web fonts settle the layout).
  useEffect(() => {
    if (!data || !location.hash) return
    const go = () => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
    requestAnimationFrame(go); document.fonts?.ready.then(() => requestAnimationFrame(go))
  }, [data])

  if (error) return <main className="loading"><p>{t.error}</p><a href={config.github}>GitHub</a></main>
  // Until the data arrive: header and story opening only. This is the markup pre-rendered in index.html, which React
  // hydrates in place; the rest of the page is added around it when the data arrive.
  if (!data) return <>
    <a className="skip" href="#content">{t.skip}</a>
    <Header lang={lang} setLang={setLang} active={active} titles={t.story.toc} />
    <main id="content"><Story data={null} lang={lang} /></main>
  </>

  const wd = data.regions.find(r => r.code === config.code)!, q = data.regions.find(r => r.code === '3')!, ch = t.chapters
  const ss = (k: 'state' | 'mix' | 'change') => wd.industries.reduce((s, i) => s + i.shiftShare[k], 0)
  const signed = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + n(Math.abs(v))
  const ind = Object.fromEntries(wd.industries.map(i => [i.id, i]))
  const cats = data.mesh.byCategory, pct = (v: number) => n((100 * v) / data.mesh.population, 1)
  const values = data.projects.map(p => p.valueMillionAUD as number), done = data.projects.filter(p => ['Complete', 'Recently completed'].includes(p.status)).length
  const src = (label: string, href = config.source) => <><a href={href}>{label}</a> · {t.updated} {DATE.toLocaleDateString(locale)}</>
  const share = <Share lang={lang} url={config.site} title={`Western Downs: ${t.subtitle}`} />

  return <>
    <a className="skip" href="#content">{t.skip}</a>
    <Header lang={lang} setLang={setLang} active={active} titles={t.story.toc} />
    <main id="content">
      <Story data={data} lang={lang} />
      <aside className="register" aria-label={lang === 'en' ? 'Evidence status' : 'Estado de la evidencia'}><p>{lang === 'en' ? 'Forensic review in progress: verification is partial. A raw-data recalculation does not validate every published claim. Unreviewed inventory entries remain explicitly unverified.' : 'Revisión forense en curso: la verificación es parcial. Recalcular datos originales no valida todas las afirmaciones publicadas. Las entradas sin revisar del inventario siguen expresamente no verificadas.'} <a href="https://github.com/DavidMume/western-downs-economic-observatory/blob/main/docs/FINAL_FORENSIC_AUDIT.md">{lang === 'en' ? 'Audit scope and evidence' : 'Alcance y evidencia de la auditoría'}</a></p></aside>
      <TargetRegister data={data} lang={lang} />
      <section className="findings" id="findings" data-chapter="opportunities">
        <div className="findings-inner">
          <p className="kicker">{t.story.summaryKicker}</p><h2 className="reveal">{t.story.summaryTitle}</h2>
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

      <section className="chapter tone-ivory" id="opportunities" data-chapter="opportunities">
        <ChapterHead n={CHAPTERS.indexOf('opportunities') + 1} ch={{ ...ch[9], kicker: t.story.toc.opportunities }} lang={lang} />
        <div id="challenges" className="constraints">
          <h3 className="sub-head">{ch[8].question}</h3>
          <p className="note">{ch[8].context}</p>
          <Figure className="wide" title={t.compareTitle} note={t.housingNote} source={src('ABS GCP G02 · G43 · 2021; SEIFA 2021')}>
            <CompareStrips regions={data.regions} lang={lang} focus={config.code} metrics={[
              { key: 'income', label: t.income, get: r => r.income, unit: 'aud' },
              { key: 'rent', label: t.rent, get: r => r.rent, unit: 'aud' },
              { key: 'participation', label: t.participation, get: r => r.participation, unit: 'pct' },
              { key: 'unemployment', label: t.unemployment, get: r => r.unemployment, unit: 'pct' },
            ]} />
          </Figure>
          <blockquote className="pull-quote reveal"><p>“{t.quote}”</p><cite><a href={data.sources.find(s => s.id === 'workforce.pdf')?.original_url + '#page=4'}>{t.quoteSource}</a></cite></blockquote>
          <Takeaways ch={ch[8]} lang={lang} finding={ch[8].finding(n(wd.income), n(wd.rent), n(q.income), n(q.rent))} />
        </div>
        <div className="opps">{t.opp.map((o, i) => <article className="opp reveal" key={o.title}><p className="opp-n">{String.fromCharCode(65 + i)}</p><h3>{o.title}</h3>
          <dl>{[o.evidence, o.mechanism, o.opportunity, o.risk, o.next].map((v, j) => <div key={j}><dt>{t.chain[j]}</dt><dd>{v}</dd></div>)}</dl></article>)}</div>
        <div className="strategy reveal"><h3>{t.strategyTitle}</h3><p className="note">{t.strategyNote}</p>
          <div className="table-scroll"><table><thead><tr><th scope="col">{t.official}</th><th scope="col">{t.indicator}</th><th scope="col">{t.opportunity}</th></tr></thead>
            <tbody>{data.strategy.map((p, i) => <tr key={p.pillar}><th scope="row">{lang === 'en' ? p.pillar : p.es}<a href={`${p.source}#page=5`}>WDRC 2023–2028 · p. 5</a></th><td>{t.pillarIndicators[i]}</td><td>{lang === 'en' ? p.opportunity : p.opportunityEs}</td></tr>)}</tbody></table></div>
        </div>
        <HousingEvidence lang={lang} />
        <Evaluation data={data} lang={lang} />
        <div className="brief-cta reveal"><div><p className="kicker">{t.brief}</p><p>Western Downs Regional Economic Development — Independent Economic Intelligence Brief</p></div><div className="cta-links"><a className="button primary" href="/brief">{t.brief}</a><a className="text-link" href="/western-downs-economic-intelligence-brief.pdf">{t.briefPdf}</a></div></div>
      </section>

      <Intelligence data={data} lang={lang} />

      <div className="threshold" data-chapter="observatory"><p className="kicker light">{t.story.toc.observatory}</p><p>{t.threshold}</p></div>
      <Observatory data={data} geo={geo} lang={lang} />

      <section className="chapter tone-ivory methodology" id="methodology" data-chapter="methodology">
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
