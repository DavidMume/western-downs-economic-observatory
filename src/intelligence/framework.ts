// Regional Development Intelligence: an independent analytical framework proposed by the author.
// It is inspired by publicly described professional themes of Economic Development Australia (EDA) and
// aligned with the Council's official strategy pillars; it is not endorsed, accredited or prescribed by EDA.
// Provenance is kept explicit per field: `eda` = public EDA material, `council` = official pillar names,
// everything else = the author's framing. Indicator metadata lives in data/metadata/indicator_registry.json.
import type { Data, Language } from '../types'
import { fmtNum } from '../charts/Charts'

export type Dim = 'business' | 'investment' | 'workforce' | 'innovation' | 'inclusion' | 'resilience' | 'housing' | 'environment'
export type Status = 'measured' | 'partial' | 'gap'
type T = { en: string; es: string }
export const REGIONS = ['LGA37310', 'LGA36910', 'LGA34860', 'LGA36630', '3'] as const
const L = (en: string, es: string): T => ({ en, es })

/** Public EDA sources (read 2 December 2026). */
export const EDA = {
  modules: 'https://www.edaustralia.com.au/training/virtual-courses/',
  roundtable: 'https://www.edaustralia.com.au/news-item/20358/edas-submission-to-the-economic-reform-roundtable',
  awards: 'https://www.edaustralia.com.au/programs/awardsforexcellence/',
  impact: 'https://www.edaustralia.com.au/about/leadership-and-influence/',
}

export const DIMENSIONS: { id: Dim; story: string[]; name: T; eda: T; council: string[]; rationale: T; opportunity: T; limits: T; next: T }[] = [
  { id: 'business', story: [], name: L('Business growth', 'Crecimiento empresarial'), council: ['Productivity & Innovation'],
    eda: L('Module 2.1 Local Business Development, Retention and Expansion (public outline)', 'Módulo 2.1 Desarrollo, retención y expansión de empresas locales (resumen público)'),
    rationale: L('Western Downs has 147.1 businesses per 1,000 residents against 92.4 in Queensland, but a smaller employing share. Business structure warrants investigation; these stocks do not measure job creation.', 'Western Downs tiene 147,1 empresas por 1.000 residentes frente a 92,4 en Queensland, pero menor proporción empleadora. Estos stocks describen estructura, no creación de empleo.'),
    opportunity: L('Before proposing hiring support, ask a stratified sample of existing firms about demand, hiring intentions and constraints. Track consenting participating firms longitudinally; annual aggregate counts cannot identify transitions into employing status.', 'Antes de proponer apoyo a la contratación, consultar demanda, intención de contratar y restricciones en una muestra estratificada de empresas. Seguir participantes con consentimiento: los conteos agregados no identifican transiciones al empleo.'),
    limits: L('Counts follow the registered address; farm enterprises inflate density; entries, exits and survival at LGA level need a further ABS cube.', 'Los conteos siguen la dirección registrada; las explotaciones agrícolas elevan la densidad; altas, bajas y supervivencia por LGA requieren otro cubo de la ABS.'),
    next: L('ABS entries and exits by LGA; business survival rates.', 'Altas y bajas por LGA de la ABS; tasas de supervivencia empresarial.') },
  { id: 'investment', story: ['investment'], name: L('Investment attraction', 'Atracción de inversión'), council: ['Productivity & Innovation', 'Sustainability & Resilience'],
    eda: L('Module 2.3 Investment Attraction and Export Development (public outline)', 'Módulo 2.3 Atracción de inversión y desarrollo exportador (resumen público)'),
    rationale: L('Project phases may change demand for workers and accommodation. This selected report extract does not quantify those effects or establish funding commitments.', 'Las fases de proyectos pueden cambiar la demanda laboral y de alojamiento. Esta selección del informe no cuantifica esos efectos ni establece compromisos financieros.'),
    opportunity: L('Four of six selected records concern batteries; this is not a representative sector share. Verify active project schedules, procurement packages and workforce accommodation before assessing a supplier or housing intervention.', 'Cuatro de seis registros seleccionados corresponden a baterías; no es una proporción sectorial representativa. Verificar cronogramas activos, compras y alojamiento antes de evaluar intervenciones.'),
    limits: L('Proponent values are not summed; jobs are unverified; there is no comparable project register for the comparison regions.', 'Los valores de los promotores no se suman; los empleos no están verificados; no hay un registro de proyectos comparable para las regiones de comparación.'),
    next: L('ABS building approvals (non-residential value) by LGA; Queensland major projects register.', 'Aprobaciones de construcción de la ABS (valor no residencial) por LGA; registro de grandes proyectos de Queensland.') },
  { id: 'workforce', story: ['social', 'economy'], name: L('Workforce development', 'Desarrollo de la fuerza laboral'), council: ['Jobs & Skills'],
    eda: L('Roundtable submission theme “Building a skilled and adaptable workforce”', 'Tema de la presentación a la Mesa Redonda: “Construir una fuerza laboral calificada y adaptable”'),
    rationale: L('SALM unemployment and Census participation describe different periods and populations. Neither identifies job vacancies, skills mismatch or people available and willing to work; employer and household evidence is required.', 'SALM y participación censal describen periodos y poblaciones distintos. No identifican vacantes, desajustes de habilidades ni personas disponibles y dispuestas a trabajar; falta evidencia empresarial y de hogares.'),
    opportunity: L('Link training places to measured employer demand (the Council’s Regional Workforce Plan) and read SALM year on year, not quarter on quarter.', 'Vincular plazas de formación con la demanda empresarial medida (Plan Regional de Fuerza Laboral del Consejo) y leer SALM interanualmente, no trimestre a trimestre.'),
    limits: L('SALM is modelled and smoothed; Census participation is from 2021; no vacancy or skills-shortage data by LGA here.', 'SALM es modelado y suavizado; la participación censal es de 2021; aquí no hay datos de vacantes ni de escasez de habilidades por LGA.'),
    next: L('Jobs and Skills Australia Internet Vacancy Index (regional); VET enrolments by residence.', 'Índice de Vacantes en Internet de Jobs and Skills Australia (regional); matrícula de formación profesional por residencia.') },
  { id: 'innovation', story: ['economy', 'specialisation'], name: L('Innovation and digital transformation', 'Innovación y transformación digital'), council: ['Productivity & Innovation'],
    eda: L('Module 2.2 Industry Clusters to Build Competitiveness and Innovation; Roundtable theme “Harnessing data and digital technology”; Awards category “Technology and AI”', 'Módulo 2.2 Clústeres industriales para la competitividad y la innovación; tema “Aprovechar los datos y la tecnología digital”; categoría de premios “Tecnología e IA”'),
    rationale: L('Productivity growth depends on adopting technology and knowledge services; in agricultural and energy regions much of it happens inside farms and plants.', 'El crecimiento de la productividad depende de adoptar tecnología y servicios de conocimiento; en regiones agrícolas y energéticas gran parte ocurre dentro de fincas y plantas.'),
    opportunity: L('Official LGA statistics cannot see agtech or digital adoption. A local business survey or a research partnership would be needed before setting any innovation objective.', 'Las estadísticas oficiales por LGA no ven la adopción agrotecnológica ni digital. Haría falta una encuesta empresarial local o una alianza de investigación antes de fijar objetivos de innovación.'),
    limits: L('The only measured proxy is industry structure; it is not innovation.', 'El único indicador medido es la estructura industrial; no es innovación.'),
    next: L('ABS Business Characteristics (state level only); regional broadband data; patent and R&D tax incentive data by postcode.', 'Características Empresariales de la ABS (solo nivel estatal); datos regionales de banda ancha; patentes e incentivos fiscales a I+D por código postal.') },
  { id: 'inclusion', story: ['social'], name: L('Economic inclusion', 'Inclusión económica'), council: ['Jobs & Skills', 'Population'],
    eda: L('Core module 1.4 Aboriginal and Torres Strait Islander Entrepreneurship & Inclusive Economic Development; elective 2.8 Equity, Diversity and Inclusion', 'Módulo troncal 1.4 Emprendimiento aborigen e isleño del Estrecho de Torres y desarrollo económico inclusivo; optativo 2.8 Equidad, diversidad e inclusión'),
    rationale: L('Area disadvantage and participation are distinct measures. Their overlap can guide questions about access, but cannot identify individual needs or establish the durability of growth.', 'La desventaja territorial y la participación son medidas distintas. Su coincidencia orienta preguntas sobre acceso, pero no identifica necesidades individuales ni demuestra la duración del crecimiento.'),
    opportunity: L('Tara is in the most disadvantaged national decile. Place-based programmes and social or local procurement clauses in major projects are options to investigate with the community.', 'Tara está en el decil nacional más desfavorecido. Programas territoriales y cláusulas de compra social o local en grandes proyectos son opciones a investigar con la comunidad.'),
    limits: L('First Nations participation is not measured. Community-led priorities and Indigenous data governance require consultation that has not occurred here; SEIFA describes areas, not individuals.', 'No se mide participación indígena. Las prioridades comunitarias y la gobernanza de datos requieren consulta que aquí no ha ocurrido; SEIFA describe áreas, no individuos.'),
    next: L('Census Indigenous labour-force tables (G-tables by Indigenous status); First Nations business registers, with community engagement.', 'Tablas censales de fuerza laboral por condición indígena; registros de empresas de pueblos originarios, con participación comunitaria.') },
  { id: 'resilience', story: ['specialisation', 'change'], name: L('Regional economic resilience', 'Resiliencia económica regional'), council: ['Sustainability & Resilience'],
    eda: L('Elective 2.6 Resilience, Risk and Economic Recovery; Roundtable theme “Building local resilience and recovery”', 'Optativo 2.6 Resiliencia, riesgo y recuperación económica; tema “Construir resiliencia y recuperación local”'),
    rationale: L('The regional-economics literature associates broader industry variety with smaller unemployment shocks (e.g. Frenken, Van Oort and Verburg 2007, Dutch regions); an economy concentrated in agriculture and energy is exposed to commodity cycles, drought and the energy transition. This is a hypothesis for Western Downs, not a local estimate.', 'La literatura de economía regional asocia una mayor variedad sectorial con choques de desempleo más pequeños (p. ej., Frenken, Van Oort y Verburg 2007, regiones neerlandesas); una economía concentrada en agricultura y energía está expuesta a ciclos de materias primas, sequías y la transición energética. Es una hipótesis para Western Downs, no una estimación local.'),
    opportunity: L('Both specialisations — agriculture and energy — carry transition and climate exposure; diversification options should be tested against supply-chain evidence, not chosen from the matrix alone.', 'Ambas especializaciones — agricultura y energía — conllevan exposición climática y de transición; las opciones de diversificación deben contrastarse con evidencia de cadenas de suministro, no elegirse solo con la matriz.'),
    limits: L('Concentration at division level is coarse; no disaster-loss or recovery data here.', 'La concentración por división es gruesa; aquí no hay datos de pérdidas ni de recuperación ante desastres.'),
    next: L('Disaster recovery funding records; employment by ANZSIC subdivision (Census TableBuilder).', 'Registros de financiamiento de recuperación ante desastres; empleo por subdivisión ANZSIC (TableBuilder del Censo).') },
  { id: 'housing', story: ['population', 'opportunities'], name: L('Housing and liveability', 'Vivienda y habitabilidad'), council: ['Liveability & Infrastructure', 'Population'],
    eda: L('Elective 2.12 Economic Development and Planning; housing named in EDA’s 2026 local-government leadership report and webinar themes', 'Optativo 2.12 Desarrollo económico y planificación; la vivienda aparece en el informe de liderazgo local de EDA de 2026 y en temas de seminarios'),
    rationale: L('New-bond rents describe transactions, not vacancies. Population projections provide conditional demographic scenarios, not a housing-demand forecast or a Council performance target.', 'Los alquileres de nuevos bonos describen transacciones, no vacancias. Las proyecciones ofrecen escenarios demográficos condicionales, no pronósticos de demanda de vivienda ni metas del Consejo.'),
    opportunity: L('Rents for new tenancies are rising: aligning housing supply with project workforce peaks and the projection range is a concrete planning question.', 'Los alquileres de nuevos contratos suben: alinear la oferta de vivienda con los picos de fuerza laboral de los proyectos y el rango de proyecciones es una pregunta concreta de planificación.'),
    limits: L('RTA medians cover new bonds only; small samples; projections are scenarios.', 'Las medianas de la RTA cubren solo nuevos bonos; muestras pequeñas; las proyecciones son escenarios.'),
    next: L('Rental vacancy rates; dwelling approvals by LGA; QGSO dwelling projections.', 'Tasas de vacancia de alquiler; aprobaciones de viviendas por LGA; proyecciones de viviendas de QGSO.') },
  { id: 'environment', story: ['investment'], name: L('Environmental sustainability', 'Sostenibilidad ambiental'), council: ['Sustainability & Resilience'],
    eda: L('Elective 2.7 The Green Economy; Roundtable theme “Investing in the net zero transformation”', 'Optativo 2.7 La economía verde; tema “Invertir en la transformación a cero neto”'),
    rationale: L('Four of the six selected project records are battery storage; environmental conditions bear directly on agriculture, the largest employer.', 'Cuatro de los seis registros de proyectos seleccionados son de almacenamiento en baterías; las condiciones ambientales inciden directamente en la agricultura, el mayor empleador.'),
    opportunity: L('Build an audited emissions and energy baseline before setting targets; the recorded projects show activity, not an environmental outcome.', 'Construir una línea base auditada de emisiones y energía antes de fijar metas; los proyectos registrados muestran actividad, no un resultado ambiental.'),
    limits: L('No audited LGA environmental series in this release.', 'Esta versión no tiene series ambientales auditadas por LGA.'),
    next: L('Modelled LGA emissions (method review first); Clean Energy Regulator postcode data with a concordance.', 'Emisiones modeladas por LGA (revisar el método primero); datos por código postal del Clean Energy Regulator con una concordancia.') },
]

/** Values per indicator and region, all computed from the audited dataset (null = not available). */
export function value(d: Data, id: string, code: string): number | null {
  const r = d.regions.find(x => x.code === code)!, dev = d.development, b = dev.businesses[code]
  const classified = r.industries.reduce((s, i) => s + i.workplace, 0)
  const last = <X,>(xs: (X | null)[]) => xs[xs.length - 1]
  switch (id) {
    case 'businesses': return b['2025'].total
    case 'businessesPer1000': return b['2025'].perThousand
    case 'businessGrowth': return 100 * (b['2025'].total / b['2023'].total - 1)
    case 'employingShare': return 100 - b['2025'].nonEmployingShare
    case 'pipeline': return code === 'LGA37310' ? d.projects.length : null
    case 'salm': return last(dev.salm[code].rate)
    case 'participation': return r.participation
    case 'knowledgeShare': return (100 * r.industries.filter(i => 'JKM'.includes(i.id)).reduce((s, i) => s + i.workplace, 0)) / classified
    case 'irsd': return r.seifa?.decileAus ?? null
    case 'income': return r.income
    case 'unemployment2021': return r.unemployment
    case 'hhi': return r.workplaceHHI
    case 'erpGrowth': return 100 * (r.erp.series['2025'] / r.erp.series['2020'] - 1)
    case 'rent': return last(dev.rents[code]['All dwellings'])
    case 'projection': return 100 * (dev.projections[code].medium['2046'] / dev.projections[code].medium['2021'] - 1)
    default: return null
  }
}

/** Time series for the trend column (Western Downs), with period labels. */
export function series(d: Data, id: string, code: string): { x: string[]; y: (number | null)[] } | null {
  const dev = d.development
  switch (id) {
    case 'businesses': return { x: ['2023', '2024', '2025'], y: (['2023', '2024', '2025'] as const).map(y => dev.businesses[code][y].total) }
    case 'salm': return { x: dev.salm.quarters, y: dev.salm[code].rate }
    case 'rent': return { x: dev.rents.quarters, y: dev.rents[code]['All dwellings'] }
    case 'erpGrowth': { const s = d.regions.find(r => r.code === code)!.erp.series; return { x: Object.keys(s), y: Object.values(s) } }
    default: return null
  }
}

export function format(lang: Language, unit: string, v: number | null) {
  if (v === null || !Number.isFinite(v)) return '—'
  const n = (x: number, dp = 0) => fmtNum(lang, x, dp)
  if (unit.startsWith('percent')) return `${n(v, 1)}%`
  if (unit.startsWith('A$')) return `A$${n(v)}`
  if (unit.startsWith('per 1,000')) return n(v, 1)
  if (unit.startsWith('index')) return n(v, 3)
  return n(v)
}

export const LOGIC: { stage: T; items: T[] }[] = [
  { stage: L('Inputs', 'Insumos'), items: [L('Council economic development budget and staff', 'Presupuesto y personal de desarrollo económico del Consejo'), L('State and federal programmes; industry partners', 'Programas estatales y federales; socios industriales'), L('Open evidence base (this observatory)', 'Base de evidencia abierta (este observatorio)')] },
  { stage: L('Activities', 'Actividades'), items: [L('Business retention and expansion visits', 'Visitas de retención y expansión empresarial'), L('Investment facilitation and supplier development', 'Facilitación de inversiones y desarrollo de proveedores'), L('Skills partnerships; housing and planning advocacy', 'Alianzas de habilidades; incidencia en vivienda y planificación')] },
  { stage: L('Outputs', 'Productos'), items: [L('Businesses assisted; enquiries facilitated', 'Empresas asistidas; consultas facilitadas'), L('Training places matched to employer needs', 'Plazas de formación ajustadas a la demanda'), L('Measured in programme records (not public here)', 'Se miden en registros de programas (no públicos aquí)')] },
  { stage: L('Outcomes', 'Resultados'), items: [L('Businesses and employing share (ABS counts, annual)', 'Empresas y proporción empleadora (conteos ABS, anual)'), L('Unemployment (SALM, quarterly); participation (Census)', 'Desempleo (SALM, trimestral); participación (Censo)'), L('Rents for new tenancies (RTA, quarterly)', 'Alquileres de nuevos contratos (RTA, trimestral)')] },
  { stage: L('Long-term impact', 'Impacto a largo plazo'), items: [L('Resident wellbeing and access, assessed against agreed objectives', 'Bienestar y acceso de residentes, según objetivos acordados'), L('Employment quality and exposure to specific shocks; diversification has trade-offs', 'Calidad del empleo y exposición a choques; diversificar tiene costos'), L('Less area disadvantage (SEIFA, income)', 'Menor desventaja territorial (SEIFA, ingreso)')] },
]
