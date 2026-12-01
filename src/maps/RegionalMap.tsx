import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
maplibregl.setWorkerUrl(workerUrl)
import type { Language } from '../types'
import { translations } from '../i18n/translations'
const cameras=[{center:[134,-26] as [number,number],zoom:3.3},{center:[146,-23] as [number,number],zoom:5},{center:[150.5,-26.65] as [number,number],zoom:7.1},{center:[150.7,-26.8] as [number,number],zoom:7.5}]
export default function RegionalMap({phase=2,mode='territory',lang,layer='income'}:{phase?:number;mode?:'territory'|'population'|'social';lang:Language;layer?:string}) {
 const host=useRef<HTMLDivElement>(null),map=useRef<maplibregl.Map|null>(null)
 const [ready,setReady]=useState(false),[failed,setFailed]=useState(false),[selected,setSelected]=useState<Record<string,any>|null>(null)
 const t=translations[lang]
 useEffect(()=>{
  if(!host.current)return
  let m:maplibregl.Map
  try{m=new maplibregl.Map({container:host.current,style:{version:8,sources:{osm:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'},states:{type:'geojson',data:'/data/australia.geojson'},regions:{type:'geojson',data:'/data/regions.geojson'},social:{type:'geojson',data:'/data/social.geojson'},dots:{type:'geojson',data:'/data/population-dots.geojson'}},layers:[{id:'background',type:'background',paint:{'background-color':'#e8ebdf'}},{id:'states',type:'fill',source:'states',paint:{'fill-color':'#dce2d5','fill-outline-color':'#a6b2a3'}},{id:'basemap',type:'raster',source:'osm',paint:{'raster-saturation':-0.85,'raster-opacity':0.52}},{id:'region-fill',type:'fill',source:'regions',paint:{'fill-color':['case',['==',['get','LGA_CODE21'],'37310'],'#28614f','#b3b9aa'],'fill-opacity':0.2}},{id:'social-fill',type:'fill',source:'social',layout:{visibility:'none'},paint:{'fill-color':'#b08a40','fill-opacity':0.78}},{id:'social-line',type:'line',source:'social',layout:{visibility:'none'},paint:{'line-color':'#f9f4e8','line-width':1}},{id:'region-line',type:'line',source:'regions',paint:{'line-color':['case',['==',['get','LGA_CODE21'],'37310'],'#153e35','#86998a'],'line-width':['case',['==',['get','LGA_CODE21'],'37310'],2.5,1]}},{id:'population',type:'circle',source:'dots',layout:{visibility:'none'},paint:{'circle-color':'#174c3d','circle-radius':['interpolate',['linear'],['get','people'],1,1.1,20,2.3],'circle-opacity':0.75}}]},...cameras[mode==='territory'?0:2],attributionControl:{compact:true},scrollZoom:false})
  }catch{setFailed(true);return}
  map.current=m
  m.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right')
  m.on('load',()=>setReady(true))
  m.on('click','social-fill',e=>{if(e.features?.[0])setSelected(e.features[0].properties)})
  m.on('mouseenter','social-fill',()=>{m.getCanvas().style.cursor='pointer'})
  m.on('mouseleave','social-fill',()=>{m.getCanvas().style.cursor=''})
  return()=>{map.current=null;m.remove()}
 },[mode])
 useEffect(()=>{
  const m=map.current;if(!ready||!m)return
  const camera=cameras[mode==='territory'?Math.min(phase,3):2]
  m.easeTo({...camera,duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:1400})
  m.setLayoutProperty('population','visibility',mode==='population'?'visible':'none')
  for(const id of ['social-fill','social-line'])m.setLayoutProperty(id,'visibility',mode==='social'?'visible':'none')
  const stops:Record<string,number[]>={income:[800,1300,1800],rent:[150,250,350],unemployment:[2,5,8],participation:[40,55,70],density:[0,5,200]}
  const v=stops[layer]||stops.income
  m.setPaintProperty('social-fill','fill-color',['interpolate',['linear'],['coalesce',['get',layer],0],v[0],'#f0deb1',v[1],'#8eac84',v[2],'#174c3d'])
 },[ready,phase,mode,layer])
 return <div className="map-wrap"><div className="map-canvas" ref={host} role="region" aria-label={lang==='en'?'Interactive ABS geography map':'Mapa interactivo de geografía ABS'}/>{failed&&<p className="map-error">{lang==='en'?'Interactive map unavailable. Geographic data remain downloadable below.':'Mapa no disponible. Los datos geográficos se pueden descargar.'}</p>}<div className="map-label">{mode==='territory'?t.territories[Math.min(phase,3)]:mode==='population'?t.census:t[layer as keyof typeof t] as string}<small>ABS · ASGS 2021</small></div>{mode==='social'&&<div className="map-legend"><div className="gradient"/>{lang==='en'?'Lower':'Menor'} <span>{lang==='en'?'Higher':'Mayor'}</span><p>{lang==='en'?'Select an area for exact values':'Selecciona un área para consultar valores'}</p></div>}{selected&&mode==='social'&&<div className="map-selection"><button onClick={()=>setSelected(null)} aria-label={lang==='en'?'Close area details':'Cerrar detalles'}>×</button><b>{selected.SA2_NAME21}</b><p>{t[layer as keyof typeof t] as string}: {Number(selected[layer]).toLocaleString(lang==='en'?'en-AU':'es-CO')}{['income','rent'].includes(layer)?' AUD': ['unemployment','participation'].includes(layer)?'%':''}</p><small>{t.census} · SA2 · ABS G01/G02/G43</small></div>}<button className="map-reset" onClick={()=>map.current?.easeTo({...cameras[mode==='territory'?Math.min(phase,3):2],duration:0})}>{t.reset}</button></div>
}
