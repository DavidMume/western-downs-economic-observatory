import { useId, useMemo, useState } from 'react'
import type { Data, Language } from '../types'
import { fmtNum } from '../charts/Charts'
import { DIMENSIONS, EDA, LOGIC, REGIONS, format, series, value, type Dim, type Status } from './framework'
import { CHAPTERS } from '../story/scenes'
import { translations } from '../i18n/translations'

type Reg = { id: string; dimension: Dim; en: string; es: string; unit: string; source: string; url: string; geography: string; period: string; period_es: string; status: Status; limitation_en: string; limitation_es: string }

const TX = {
  en: {
    kicker: 'Regional Development Intelligence', title: 'From evidence to development choices',
    lede: 'The opportunities above come from the evidence in the story. This independent framework organises the same evidence into eight development dimensions, shows what can be measured today and where each one appeared in the story, and links it to the Council’s official strategy pillars.', seen: 'In the story',
    notEda: 'Inspired by publicly described professional themes of Economic Development Australia (EDA). It is not endorsed, accredited or prescribed by EDA; its Evaluation and Measurement Toolkit is a members’ resource and was not used.',
    key: 'How to read provenance', prov: { eda: 'EDA public material', council: 'Council objective (official)', indicator: 'Verified indicator', evidence: 'Regional evidence', author: 'Author’s proposal' },
    scorecard: 'Regional Evidence Catalogue', scoreNote: 'Latest available official or derived value per region, with its reference period. No composite score or ranking is calculated: the indicators measure different things and no defensible weighting exists.',
    choose: 'Development dimension', indicator: 'Indicator', trend: 'Western Downs trend', rationale: 'Economic rationale', opportunity: 'Potential opportunity (author)', limits: 'Limitations', next: 'Data to obtain next', edaTheme: 'Related EDA theme', pillars: 'Council strategy pillar',
    notMeasured: 'Not yet measured with audited data', status: { measured: 'Indicator available', partial: 'Partly measured', gap: 'Not yet measured' } as Record<Status, string>,
    regions: { LGA37310: 'Western Downs', LGA36910: 'Toowoomba', LGA34860: 'Maranoa', LGA36630: 'South Burnett', '3': 'Queensland' } as Record<string, string>,
    logic: 'Economic development logic model', logicNote: 'Outcome indicators move for many reasons. Changes cannot be attributed to Council activity without a counterfactual design (for example, comparison regions with similar starting points).',
    align: 'Strategic alignment matrix', alignNote: 'Read across: an EDA theme, the official Council pillar it relates to, the verified indicator, what the evidence shows, and the author’s opportunity. Pillar names are from the Economic Development Strategy 2023–2028 (p. 5).',
    avail: 'Data availability matrix', availNote: 'What each dimension can measure today with official data, and what requires further research.', indicators: 'Indicators', geography: 'Geography', latest: 'Latest period', comparable: 'Comparison regions',
    method: 'Method notes', matrixMethod: 'Opportunity matrix. Horizontal axis: location quotient of employed residents, 2021 (Census TSP T34). Vertical axis: growth of the industry in Western Downs, 2011–2021, minus its growth across Queensland, in percentage points — equal to 100 × the shift-share regional residual divided by 2011 employment. Boundaries are fixed and transparent: LQ = 1 (same share as Queensland) and a zero growth gap. Limitations: two Census endpoints miss the 2013–2015 gas-construction peak; residents are counted where they live, not where they work; industries under 100 workers are volatile; LQ measures concentration, not productivity; quadrants describe the past and are not recommendations.',
    impactMethod: 'Why there is no economic-impact simulator. The EDA-commissioned Economic Development Sector Impact Report (University of Newcastle, 24 May 2024) estimates A$3.94–4.12 of benefit per A$1 by applying a national fiscal-investment multiplier curve (OECD, Australia 2009) and a tourism multiplier (Tourism Satellite Account) to local-government COFOG spending, under three assumed splits of strategic and enabling activity. The report itself notes that the average may not reflect any individual council. Applying it to Western Downs would need local expenditure data and a regional multiplier, which are not available; doing so would invent precision.',
    sources: 'EDA sources consulted', sourceList: [['Training modules (public outlines)', EDA.modules], ['Economic Reform Roundtable submission, 2025', EDA.roundtable], ['Awards for Excellence 2026', EDA.awards], ['Sector impact report and leadership research', EDA.impact]] as [string, string][],
    yoy: 'on a year earlier', statusLabel: 'Status',
  },
  es: {
    kicker: 'Inteligencia para el Desarrollo Regional', title: 'De la evidencia a las decisiones de desarrollo',
    lede: 'Las oportunidades anteriores surgen de la evidencia de la historia. Este marco independiente ordena esa misma evidencia en ocho dimensiones del desarrollo, muestra qué puede medirse hoy y dónde apareció cada una en la historia, y la vincula con los pilares oficiales de la estrategia del Consejo.', seen: 'En la historia',
    notEda: 'Inspirado en temas profesionales descritos públicamente por Economic Development Australia (EDA). No está avalado, acreditado ni prescrito por EDA; su Evaluation and Measurement Toolkit es un recurso para miembros y no se utilizó.',
    key: 'Cómo leer la procedencia', prov: { eda: 'Material público de EDA', council: 'Objetivo del Consejo (oficial)', indicator: 'Indicador verificado', evidence: 'Evidencia regional', author: 'Propuesta del autor' },
    scorecard: 'Catálogo de evidencia regional', scoreNote: 'Último valor oficial o derivado disponible por región, con su período de referencia. No se calcula ninguna puntuación compuesta ni clasificación: los indicadores miden cosas distintas y no existe una ponderación defendible.',
    choose: 'Dimensión de desarrollo', indicator: 'Indicador', trend: 'Tendencia de Western Downs', rationale: 'Fundamento económico', opportunity: 'Oportunidad potencial (autor)', limits: 'Limitaciones', next: 'Datos a obtener', edaTheme: 'Tema de EDA relacionado', pillars: 'Pilar de la estrategia del Consejo',
    notMeasured: 'Aún no medido con datos auditados', status: { measured: 'Indicador disponible', partial: 'Medida en parte', gap: 'Aún no medida' } as Record<Status, string>,
    regions: { LGA37310: 'Western Downs', LGA36910: 'Toowoomba', LGA34860: 'Maranoa', LGA36630: 'South Burnett', '3': 'Queensland' } as Record<string, string>,
    logic: 'Modelo lógico del desarrollo económico', logicNote: 'Los indicadores de resultado cambian por muchas razones. Sus cambios no pueden atribuirse a la acción del Consejo sin un diseño contrafactual (por ejemplo, regiones de comparación con puntos de partida similares).',
    align: 'Matriz de alineación estratégica', alignNote: 'Se lee de izquierda a derecha: un tema de EDA, el pilar oficial del Consejo relacionado, el indicador verificado, lo que muestra la evidencia y la oportunidad que propone el autor. Los nombres de los pilares provienen de la Estrategia de Desarrollo Económico 2023–2028 (p. 5).',
    avail: 'Matriz de disponibilidad de datos', availNote: 'Qué puede medir hoy cada dimensión con datos oficiales y qué requiere más investigación.', indicators: 'Indicadores', geography: 'Geografía', latest: 'Último período', comparable: 'Regiones de comparación',
    method: 'Notas metodológicas', matrixMethod: 'Matriz de oportunidades. Eje horizontal: cociente de localización de los residentes ocupados, 2021 (Censo TSP T34). Eje vertical: crecimiento de la industria en Western Downs, 2011–2021, menos su crecimiento en Queensland, en puntos porcentuales — igual a 100 × el residuo regional del shift-share dividido por el empleo de 2011. Los límites son fijos y transparentes: LQ = 1 (misma participación que Queensland) y brecha de crecimiento nula. Limitaciones: dos censos no captan el pico de construcción del gas de 2013–2015; los residentes se cuentan donde viven, no donde trabajan; las industrias con menos de 100 trabajadores son volátiles; el LQ mide concentración, no productividad; los cuadrantes describen el pasado y no son recomendaciones.',
    impactMethod: 'Por qué no hay un simulador de impacto económico. El Economic Development Sector Impact Report encargado por EDA (Universidad de Newcastle, 24 de mayo de 2024) estima entre A$3,94 y 4,12 de beneficio por cada A$1 aplicando una curva nacional de multiplicadores de inversión fiscal (OCDE, Australia 2009) y un multiplicador turístico (Cuenta Satélite de Turismo) al gasto COFOG de los gobiernos locales, bajo tres supuestos de reparto entre actividades estratégicas y de soporte. El propio informe advierte que el promedio puede no reflejar a ningún consejo concreto. Aplicarlo a Western Downs exigiría datos locales de gasto y un multiplicador regional, que no están disponibles; hacerlo inventaría precisión.',
    sources: 'Fuentes de EDA consultadas', sourceList: [['Módulos de formación (resúmenes públicos)', EDA.modules], ['Presentación a la Economic Reform Roundtable, 2025', EDA.roundtable], ['Premios a la Excelencia 2026', EDA.awards], ['Informe de impacto sectorial e investigación de liderazgo', EDA.impact]] as [string, string][],
    yoy: 'respecto de un año antes', statusLabel: 'Estado',
  },
}

const PILLAR_ES: Record<string, string> = { 'Jobs & Skills': 'Empleo y habilidades', 'Liveability & Infrastructure': 'Habitabilidad e infraestructura', Population: 'Población', 'Productivity & Innovation': 'Productividad e innovación', 'Sustainability & Resilience': 'Sostenibilidad y resiliencia' }

/** Quarter labels from the two source formats ("2026-06" in SALM, "2026-Sep" in RTA). */
function quarter(lang: Language, q: string) {
  const [y, m] = q.split('-'), month = isNaN(+m) ? ['Mar', 'Jun', 'Sep', 'Dec'].indexOf(m) * 3 + 2 : +m - 1
  return new Date(+y, month, 1).toLocaleDateString(lang === 'en' ? 'en-AU' : 'es-CO', { month: 'short', year: 'numeric' })
}

function Spark({ ys, label }: { ys: (number | null)[]; label: string }) {
  const v = ys.map((y, i) => [i, y] as const).filter((p): p is readonly [number, number] => p[1] !== null)
  if (v.length < 2) return null
  const lo = Math.min(...v.map(p => p[1])), hi = Math.max(...v.map(p => p[1])), X = (i: number) => (i / (ys.length - 1)) * 116 + 2, Y = (y: number) => 26 - ((y - lo) / (hi - lo || 1)) * 22
  return <svg className="spark" viewBox="0 0 120 30" role="img" aria-label={label}><path d={v.map(([i, y], k) => `${k ? 'L' : 'M'}${X(i).toFixed(1)},${Y(y).toFixed(1)}`).join('')} /><circle cx={X(v[v.length - 1][0])} cy={Y(v[v.length - 1][1])} r="2.6" /></svg>
}

export default function Intelligence({ data, lang }: { data: Data; lang: Language }) {
  const t = TX[lang], [dim, setDim] = useState<Dim>('business'), tabs = useId()
  const reg = data.registry as Reg[]
  const n = (v: number, d = 0) => fmtNum(lang, v, d)
  const v = (id: string, code = 'LGA37310') => value(data, id, code) ?? NaN
  const pc = (x: number) => `${x >= 0 ? '+' : '−'}${n(Math.abs(x), 1)}%`

  // One evidence sentence per dimension, every number from the audited dataset.
  const evidence = useMemo(() => {
    const dev = data.development, projects = data.projects, values = projects.map(p => p.valueMillionAUD as number)
    const batteries = projects.filter(p => /battery|bess/i.test(p.name)).length
    const rents = dev.rents, ri = rents.quarters.length - 1, yoy = (c: string) => 100 * ((rents[c]['All dwellings'][ri] ?? NaN) / (rents[c]['All dwellings'][ri - 4] ?? NaN) - 1)
    const tara = data.social.find(s => s.name === 'Tara')
    const lastQ = quarter(lang, dev.salm.quarters[dev.salm.quarters.length - 1]), rentQ = quarter(lang, rents.quarters[ri])
    const en: Record<Dim, string> = {
      business: `${n(v('businesses'))} businesses in June 2025 (${pc(v('businessGrowth'))} since 2023); ${n(v('businessesPer1000'), 1)} per 1,000 residents against ${n(v('businessesPer1000', '3'), 1)} in Queensland; ${n(v('employingShare'), 1)}% employ staff (Queensland ${n(v('employingShare', '3'), 1)}%).`,
      investment: `${projects.length} selected report records with reported values of A$${n(Math.min(...values))}m to A$${n(Math.max(...values))}m each (not summed); ${batteries} are battery storage.`,
      workforce: `SALM unemployment ${n(v('salm'), 1)}% in ${lastQ} (all Queensland LGAs combined ${n(v('salm', '3'), 1)}%); participation ${n(v('participation'), 1)}% in 2021 (Queensland ${n(v('participation', '3'), 1)}%).`,
      innovation: `${n(v('knowledgeShare'), 1)}% of local jobs were in information, finance and professional services in 2021 (Queensland ${n(v('knowledgeShare', '3'), 1)}%).`,
      inclusion: `Council area in IRSD decile ${n(v('irsd'))} nationally; Tara SA2 in decile ${tara?.decileAus ?? '—'}; median household income A$${n(v('income'))} a week (Queensland A$${n(v('income', '3'))}).`,
      resilience: `Concentration index ${n(v('hhi'), 3)} (Queensland ${n(v('hhi', '3'), 3)}); population ${pc(v('erpGrowth'))} between 2020 and 2025 (Queensland ${pc(v('erpGrowth', '3'))}).`,
      housing: `Median rent for new bonds A$${n(v('rent'))} a week in ${rentQ} (${pc(yoy('LGA37310'))} ${t.yoy}; Queensland A$${n(v('rent', '3'))}, ${pc(yoy('3'))}); medium projection ${pc(v('projection'))} from 2021 to 2046.`,
      environment: `No audited environmental series yet; ${batteries} of the ${projects.length} selected report records are battery storage.`,
    }
    const es: Record<Dim, string> = {
      business: `${n(v('businesses'))} empresas en junio de 2025 (${pc(v('businessGrowth'))} desde 2023); ${n(v('businessesPer1000'), 1)} por cada 1.000 residentes frente a ${n(v('businessesPer1000', '3'), 1)} en Queensland; el ${n(v('employingShare'), 1)}% tiene empleados (Queensland ${n(v('employingShare', '3'), 1)}%).`,
      investment: `${projects.length} registros seleccionados con valores reportados de A$${n(Math.min(...values))} a A$${n(Math.max(...values))} millones cada uno (no sumados); ${batteries} son de almacenamiento en baterías.`,
      workforce: `Desempleo SALM de ${n(v('salm'), 1)}% en ${lastQ} (todas las LGA de Queensland juntas: ${n(v('salm', '3'), 1)}%); participación de ${n(v('participation'), 1)}% en 2021 (Queensland ${n(v('participation', '3'), 1)}%).`,
      innovation: `El ${n(v('knowledgeShare'), 1)}% de los empleos locales estaba en información, finanzas y servicios profesionales en 2021 (Queensland ${n(v('knowledgeShare', '3'), 1)}%).`,
      inclusion: `El área del Consejo está en el decil IRSD ${n(v('irsd'))} nacional; el SA2 de Tara, en el decil ${tara?.decileAus ?? '—'}; ingreso mediano del hogar de A$${n(v('income'))} por semana (Queensland A$${n(v('income', '3'))}).`,
      resilience: `Índice de concentración ${n(v('hhi'), 3)} (Queensland ${n(v('hhi', '3'), 3)}); población ${pc(v('erpGrowth'))} entre 2020 y 2025 (Queensland ${pc(v('erpGrowth', '3'))}).`,
      housing: `Alquiler mediano de nuevos bonos de A$${n(v('rent'))} por semana en ${rentQ} (${pc(yoy('LGA37310'))} ${t.yoy}; Queensland A$${n(v('rent', '3'))}, ${pc(yoy('3'))}); proyección media ${pc(v('projection'))} entre 2021 y 2046.`,
      environment: `Aún no hay series ambientales auditadas; ${batteries} de los ${projects.length} registros seleccionados son de almacenamiento en baterías.`,
    }
    return lang === 'en' ? en : es
  }, [data, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const status = (d: Dim): Status => { const s = reg.filter(r => r.dimension === d).map(r => r.status); return s.every(x => x === 'gap') ? 'gap' : s.every(x => x === 'measured') ? 'measured' : 'partial' }
  const D = DIMENSIONS.find(x => x.id === dim)!, rows = reg.filter(r => r.dimension === dim)
  const pillar = (p: string) => (lang === 'en' ? p : PILLAR_ES[p] ?? p)
  const Badge = ({ s }: { s: Status }) => <span className={`status status-${s}`}>{t.status[s]}</span>

  const toc = translations[lang].story.toc as Record<string, string>, num = (c: string) => String(CHAPTERS.indexOf(c as typeof CHAPTERS[number]) + 1).padStart(2, '0')
  return <section className="chapter tone-ivory intelligence" id="intelligence" data-chapter="intelligence" aria-labelledby="intel-title">
    <header className="chapter-head" id="development-intelligence">
      <p className="kicker"><span className="kicker-n">{num('intelligence')}</span>{t.kicker}</p><h2 id="intel-title">{t.title}</h2><p className="lede">{t.lede}</p>
      <p className="note disclaimer">{t.notEda}</p>
      <dl className="prov-key" aria-label={t.key}>{Object.entries(t.prov).map(([k, label]) => <div key={k}><dt className={`prov prov-${k}`}>{label}</dt></div>)}</dl>
    </header>

    <div className="scorecard">
      <h3>{t.scorecard}</h3><p className="note">{t.scoreNote}</p>
      <div className="dim-tabs" role="tablist" aria-label={t.choose}>
        {DIMENSIONS.map(x => <button key={x.id} role="tab" id={`${tabs}-${x.id}`} aria-selected={dim === x.id} aria-controls={`${tabs}-panel`} className={dim === x.id ? 'is-on' : ''} onClick={() => setDim(x.id)}>
          <span>{x.name[lang]}</span><Badge s={status(x.id)} /></button>)}
      </div>
      <div className="dim-panel" role="tabpanel" id={`${tabs}-panel`} aria-labelledby={`${tabs}-${dim}`} key={dim}>
        <div className="dim-text">
          <p><b>{t.rationale}.</b> {D.rationale[lang]}</p>
          <p className="prov-line"><span className="prov prov-eda">{t.edaTheme}</span> {D.eda[lang]}</p>
          <p className="prov-line"><span className="prov prov-council">{t.pillars}</span> {D.council.map(pillar).join(' · ')}</p>
          <p className="prov-line"><span className="prov prov-evidence">{t.prov.evidence}</span> {evidence[dim]}</p>
          <p className="prov-line"><span className="prov prov-author">{t.opportunity}</span> {D.opportunity[lang]}</p>
          {D.story.length > 0 && <p className="story-links">{t.seen}: {D.story.map(c => <a key={c} href={`#${c}`}><span className="kicker-n">{num(c)}</span>{toc[c]}</a>)}</p>}
          <p className="note"><b>{t.limits}.</b> {D.limits[lang]} <b>{t.next}:</b> {D.next[lang]}</p>
        </div>
        <div className="table-scroll"><table className="score-table">
          <thead><tr><th scope="col">{t.indicator}</th>{REGIONS.map(c => <th scope="col" key={c}>{t.regions[c]}</th>)}<th scope="col">{t.trend}</th></tr></thead>
          <tbody>{rows.map(r => {
            const s = series(data, r.id, 'LGA37310')
            return <tr key={r.id}>
              <th scope="row">{r[lang]}<small>{lang === 'en' ? r.period : r.period_es} · <a href={r.url || undefined}>{r.source}</a></small></th>
              {r.status === 'gap' ? <td colSpan={REGIONS.length + 1} className="gap-cell">{t.notMeasured} — {lang === 'en' ? r.limitation_en : r.limitation_es}</td> : <>
                {REGIONS.map(c => <td key={c} className={c === 'LGA37310' ? 'is-focus' : ''}>{format(lang, r.unit, value(data, r.id, c))}</td>)}
                <td>{s && <Spark ys={s.y} label={`${r[lang]}: ${s.x[0]}–${s.x[s.x.length - 1]}`} />}</td></>}
            </tr>
          })}</tbody>
        </table></div>
      </div>
    </div>

    <div className="logic">
      <h3>{t.logic}</h3>
      <ol className="logic-flow">{LOGIC.map(s => <li key={s.stage.en}><h4>{s.stage[lang]}</h4><ul>{s.items.map(i => <li key={i.en}>{i[lang]}</li>)}</ul></li>)}</ol>
      <p className="note">{t.logicNote}</p>
    </div>

    <div className="align">
      <h3>{t.align}</h3><p className="note">{t.alignNote}</p>
      <div className="table-scroll"><table className="align-table">
        <thead><tr>{(['eda', 'council', 'indicator', 'evidence', 'author'] as const).map(k => <th scope="col" key={k}><span className={`prov prov-${k}`}>{t.prov[k]}</span></th>)}</tr></thead>
        <tbody>{DIMENSIONS.map(x => <tr key={x.id}>
          <th scope="row"><b>{x.name[lang]}</b><small>{x.eda[lang]}</small></th>
          <td>{x.council.map(pillar).join(' · ')}</td>
          <td>{reg.filter(r => r.dimension === x.id && r.status !== 'gap').map(r => r[lang]).join('; ') || '—'}</td>
          <td>{evidence[x.id]}</td><td>{x.opportunity[lang]}</td>
        </tr>)}</tbody>
      </table></div>
    </div>

    <div className="avail">
      <h3>{t.avail}</h3><p className="note">{t.availNote}</p>
      <div className="table-scroll"><table className="avail-table">
        <thead><tr><th scope="col">{t.choose}</th><th scope="col">{t.statusLabel}</th><th scope="col">{t.indicators}</th><th scope="col">{t.latest}</th><th scope="col">{t.comparable}</th><th scope="col">{t.next}</th></tr></thead>
        <tbody>{DIMENSIONS.map(x => { const rs = reg.filter(r => r.dimension === x.id), m = rs.filter(r => r.status !== 'gap')
          return <tr key={x.id}><th scope="row">{x.name[lang]}</th><td><Badge s={status(x.id)} /></td><td>{m.length}/{rs.length}</td>
            <td>{m.map(r => (lang === 'en' ? r.period : r.period_es)).filter((p, i, a) => a.indexOf(p) === i).join('; ') || '—'}</td>
            <td>{m.length ? (m.some(r => r.geography.startsWith('Western Downs only')) ? (lang === 'en' ? 'Partly' : 'En parte') : (lang === 'en' ? 'Yes' : 'Sí')) : '—'}</td><td>{x.next[lang]}</td></tr> })}</tbody>
      </table></div>
    </div>

    <div className="method-notes">
      <h3>{t.method}</h3><p>{t.matrixMethod}</p><p>{t.impactMethod}</p>
      <h4>{t.sources}</h4><ul>{t.sourceList.map(([label, href]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
    </div>
  </section>
}
