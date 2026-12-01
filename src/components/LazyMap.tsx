import {lazy,Suspense,useEffect,useRef,useState} from 'react'
import type {ComponentProps} from 'react'
const RegionalMap=lazy(()=>import('../maps/RegionalMap'))
export default function LazyMap(props:ComponentProps<typeof RegionalMap>){
 const ref=useRef<HTMLDivElement>(null),[visible,setVisible]=useState(false)
 useEffect(()=>{if(!ref.current)return;const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setVisible(true);observer.disconnect()}},{rootMargin:'500px'});observer.observe(ref.current);return()=>observer.disconnect()},[])
 const placeholder=<div className="map-placeholder">{props.lang==='en'?'Regional map':'Mapa regional'}</div>
 return <div ref={ref}>{visible?<Suspense fallback={placeholder}><RegionalMap {...props}/></Suspense>:placeholder}</div>
}
