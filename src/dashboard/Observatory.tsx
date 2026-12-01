import { useState } from 'react'
import type {Data,Language,Region} from '../types'
import {translations} from '../i18n/translations'
export const metrics=['population','income','rent','participation','unemployment','dependency','workplaceHHI'] as const
export function metricValue(r:Region,key:string,year:number):number|null{
 if(key==='population')return r.history.find(h=>h.year===year)?.population??null
 if(year!==2021)return null
 return r[key as keyof Region] as number
}
export default function Observatory({data,lang}:{data:Data;lang:Language}){
 const [code,setCode]=useState('LGA37310'),[compare,setCompare]=useState('3'),[metric,setMetric]=useState('population'),[year,setYear]=useState(2021)
 const t=translations[lang],label=(k:string)=>({population:t.people,workplaceHHI:t.hhi,...t} as Record<string,any>)[k] as string
 const a=data.regions.find(r=>r.code===code)!,b=data.regions.find(r=>r.code===compare)!,unit=['income','rent'].includes(metric)?t.aud:metric==='population'?t.persons:metric==='dependency'?t.ratio:metric==='workplaceHHI'?'0–1':t.percent
 const fmt=(v:number|null)=>v===null?t.noData:v.toLocaleString(lang==='en'?'en-AU':'es-CO',{maximumFractionDigits:metric==='workplaceHHI'?3:metric==='population'?0:1})
 const download=()=>{
  const rows=[['region','code','year','metric','value','unit','source','geography'],...[a,b].map(r=>[r.name,r.code,year,metric,metricValue(r,metric,year)??'',unit,'ABS 2021 GCP/TSP/WPP','ASGS Edition 3; 2021 LGA/STE'])]
  const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(c=>'"'+String(c).replaceAll('"','""')+'"').join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='western-downs-selection.csv';link.click();URL.revokeObjectURL(url)
 }
 return <section className="observatory section" id="observatory"><div className="section-heading"><p className="eyebrow">{t.dashboard}</p><h2>{t.observatoryTitle}</h2><p>{t.observatoryText}</p></div><div className="filters"><label>{t.region}<select value={code} onChange={e=>setCode(e.target.value)}>{data.regions.map(r=><option key={r.code} value={r.code}>{r.name}</option>)}</select></label><label>{t.compare}<select value={compare} onChange={e=>setCompare(e.target.value)}>{data.regions.map(r=><option key={r.code} value={r.code}>{r.name}</option>)}</select></label><label>{t.metric}<select value={metric} onChange={e=>setMetric(e.target.value)}>{metrics.map(k=><option key={k} value={k}>{label(k)}</option>)}</select></label><label>{t.period}<select value={year} onChange={e=>setYear(Number(e.target.value))}>{[2011,2016,2021].map(y=><option key={y}>{y}</option>)}</select></label></div><div className="comparison" aria-live="polite">{[a,b].map((r,i)=><div className="comparison-cell" key={i}><span>{r.name}</span><strong>{fmt(metricValue(r,metric,year))}</strong><small>{label(metric)} · {unit} · {year}</small></div>)}</div><p className="data-definition"><b>{t.definition}: </b>{metric==='population'?(lang==='en'?'People at usual residence; harmonised Time Series Profile T01.':'Personas en residencia habitual; Time Series Profile T01 armonizado.'):metric==='workplaceHHI'?t.classified:metric==='dependency'?t.ageText:metric==='income'||metric==='rent'?t.housingNote:lang==='en'?'Labour force is employed plus unemployed persons aged 15+. Unemployment denominator: labour force. Participation denominator: all persons aged 15+. Census snapshot, G46.':'Fuerza laboral: empleados y desempleados de 15+ años. Desempleo: sobre fuerza laboral. Participación: sobre toda la población de 15+. Fotografía censal, G46.'}</p><div className="actions"><button onClick={download}>{t.download}</button><a href="/data/indicators.csv" download>{t.allData}</a><a href="/brief.html" target="_blank" rel="noreferrer">{t.brief}</a></div><p className="caption">ABS · GCP G01/G02/G46, TSP T01, WPP W09 · {t.geography}: LGA/STE 2021 · {t.updated}: 01/12/2026</p></section>
}
