import { geoMercator,geoPath,max,scaleLinear,line,curveMonotoneX } from 'd3'
import type { Geo,Language,Region } from '../types'
import { translations } from '../i18n/translations'
export function HeroMap({geo}:{geo:Geo|null}){
 if(!geo)return <div className="hero-map"/>
 const wd=geo.features.find(f=>f.properties.LGA_CODE21==='37310')
 const projection=geoMercator().fitExtent([[100,40],[610,570]],wd)
 const path=geoPath(projection)
 return <svg className="hero-map" viewBox="0 0 700 620" aria-label="Western Downs · ABS 2021 boundary" role="img"><defs><pattern id="field" width="30" height="30" patternTransform="rotate(25)" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#254b3e"/><path d="M0 0V30M10 0V30M20 0V30" stroke="#65836a" strokeWidth="1"/></pattern><clipPath id="region-clip"><path d={path(wd)||''}/></clipPath></defs><g className="map-grid">{Array.from({length:13},(_,i)=><path key={i} d={`M0 ${i*50}H700M${i*60} 0V620`} stroke="#fff" opacity=".08"/>)}</g><path d={path(wd)||''} fill="url(#field)" stroke="#c8b779" strokeWidth="2"/><g clipPath="url(#region-clip)"><path d="M30 380 Q180 120 380 290T680 160M130 550 Q260 240 600 470" fill="none" stroke="#e1c98a" strokeWidth="6" opacity=".45"/></g><text x="85" y="595" fill="#a6bda9" fontSize="13" letterSpacing="3">ASGS 2021 · LGA 37310</text><text x="530" y="75" fill="#d9d7bd" fontSize="13">N</text><path d="M535 90V125M528 100L535 90L542 100" fill="none" stroke="#d9d7bd"/></svg>
}
export function PopulationTrend({region,lang}:{region:Region;lang:Language}){
 const x=scaleLinear().domain([2011,2021]).range([55,580]), y=scaleLinear().domain([0,max(region.history,d=>d.population)!*1.15]).range([245,25])
 const path=line<{year:number;population:number}>().x(d=>x(d.year)).y(d=>y(d.population)).curve(curveMonotoneX)(region.history)
 const fmt=(n:number)=>n.toLocaleString(lang==='en'?'en-AU':'es-CO')
 return <svg viewBox="0 0 640 300" role="img" aria-label={translations[lang].populationTrend}>{y.ticks(4).map(n=><g key={n}><line x1="55" x2="590" y1={y(n)} y2={y(n)} stroke="#d6d9cf"/><text x="45" y={y(n)+4} textAnchor="end" fontSize="13" fill="currentColor">{fmt(n)}</text></g>)}<path d={path||''} fill="none" stroke="#28614f" strokeWidth="4"/>{region.history.map(d=><g key={d.year}><circle cx={x(d.year)} cy={y(d.population)} r="6" fill="#b08a40"/><text x={x(d.year)} y={y(d.population)-16} textAnchor="middle" fontSize="15" fill="currentColor">{fmt(d.population)}</text><text x={x(d.year)} y="280" textAnchor="middle" fontSize="14" fill="currentColor">{d.year}</text></g>)}</svg>
}
export function Pyramid({region,lang}:{region:Region;lang:Language}){
 const rows=[...region.age].reverse(),m=max(rows,d=>Math.max(d.male,d.female))!,x=scaleLinear().domain([0,m]).range([0,230]),t=translations[lang]
 return <div><div className="pyramid-legend"><span>● {t.male}</span><span>● {t.female}</span></div><svg viewBox="0 0 620 550" role="img" aria-label={`${t.ageTitle} · ${t.census}`}>{rows.map((d,i)=><g key={d.age} transform={`translate(0,${i*24+15})`}><text x="310" y="14" fontSize="13" textAnchor="middle" fill="currentColor">{d.age}</text><rect x={275-x(d.male)} y="0" width={x(d.male)} height="17" fill="#28614f"><title>{d.age} · {t.male}: {d.male}</title></rect><rect x="345" y="0" width={x(d.female)} height="17" fill="#b08a40"><title>{d.age} · {t.female}: {d.female}</title></rect></g>)}</svg></div>
}
export function IndustryBars({region,lang,basis,lq=false}:{region:Region;lang:Language;basis:'resident'|'workplace';lq?:boolean}){
 const data=[...region.industries].sort((a,b)=>(lq?b[basis+'LQ' as 'residentLQ']:b[basis])-(lq?a[basis+'LQ' as 'residentLQ']:a[basis]))
 const ceiling=max(data,d=>lq?d[basis+'LQ' as 'residentLQ']:d[basis])||1
 return <div className="bars">{data.map(s=>{const v=lq?s[basis+'LQ' as 'residentLQ']:s[basis];return <div className="bar-row" key={s.id}><div className="bar-title"><span>{lang==='en'?s.name:s.es}</span><b>{v.toLocaleString(lang==='en'?'en-AU':'es-CO',{maximumFractionDigits:lq?2:0})}{lq?'×':''}</b></div><div className="bar-track"><div className={s.id==='A'||s.id==='B'||s.id==='D'?'bar-fill accent':'bar-fill'} style={{width:`${v/ceiling*100}%`}}/>{lq&&<i style={{left:`${100/ceiling}%`}} title="LQ = 1"/>}</div></div>})}</div>
}
