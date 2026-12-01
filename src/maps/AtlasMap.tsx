import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { geoCentroid } from 'd3'
import type { Geo, Language } from '../types'
import { translations } from '../i18n/translations'
import { colors, socialScale, type SocialKey } from '../config/design'
maplibregl.setWorkerUrl(workerUrl)

// Steps: 0 Australia · 1 Queensland · 2 Western Downs · 3 towns · 4 dots · 5 land-use categories · 6 SA2 choropleth.
const WD: [[number, number], [number, number]] = [[149.0973, -28.0144], [151.6745, -25.5988]]
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const narrow = () => innerWidth < 1000 // phones and tablets: cards rise over a full-width map

function padding() {
  const phone = innerWidth < 600
  return narrow() ? { top: phone ? 150 : 120, bottom: Math.round(innerHeight * (phone ? 0.45 : 0.3)), left: 20, right: 20 } : { top: 90, bottom: 60, left: Math.round(Math.min(520, innerWidth * 0.4)), right: 60 }
}

// Padding is set once per resize and animations are stopped before a new one starts: interrupting a padded
// flyTo/fitBounds with different padding makes MapLibre produce NaN coordinates.
function camera(m: maplibregl.Map, step: number) {
  const mobile = narrow(), duration = reduced() ? 0 : step < 3 ? 2600 : 1600
  m.stop()
  const target = step === 0 ? { center: [134, -27.5] as [number, number], zoom: mobile ? (innerWidth < 600 ? 2.3 : 2.9) : 3.1 }
    : step === 1 ? { center: [146, -22] as [number, number], zoom: mobile ? (innerWidth < 600 ? 3.5 : 4.1) : 4.4 }
    : (() => { const c = m.cameraForBounds(WD); return c?.center ? { center: c.center, zoom: Math.min(c.zoom ?? 7, step === 3 ? 8.4 : 8) } : null })()
  if (!target) return
  if (duration) m.flyTo({ ...target, duration, essential: true }); else m.jumpTo(target)
}

const placeLabel = (lang: Language): maplibregl.ExpressionSpecification => ['coalesce', ['get', `name:${lang}`], ['get', 'name:latin'], ['get', 'name']]

export default function AtlasMap({ step, lang, layer }: { step: number; lang: Language; layer: SocialKey }) {
  const host = useRef<HTMLDivElement>(null), map = useRef<maplibregl.Map | null>(null)
  const [ready, setReady] = useState(false), [failed, setFailed] = useState(false)
  const t = translations[lang]

  useEffect(() => {
    if (!host.current) return
    let m: maplibregl.Map
    try {
      m = new maplibregl.Map({
        container: host.current, interactive: false, attributionControl: false, fadeDuration: 0,
        center: [134, -27.5], zoom: narrow() ? 2.3 : 3.1,
        style: {
          version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
          transition: { duration: 900, delay: 0 },
          sources: {
            omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' },
            states: { type: 'geojson', data: '/data/australia.geojson', attribution: '© ABS (CC BY 4.0)' },
            regions: { type: 'geojson', data: '/data/regions.geojson' },
            social: { type: 'geojson', data: '/data/social.geojson' },
            dots: { type: 'geojson', data: '/data/population-dots.geojson' },
            labels: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
          },
          layers: [
            { id: 'bg', type: 'background', paint: { 'background-color': colors.paper } },
            { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': colors.water } },
            { id: 'qld', type: 'fill', source: 'states', filter: ['==', ['get', 'STE_CODE21'], '3'], paint: { 'fill-color': colors.sand, 'fill-opacity': 0 } },
            { id: 'rivers', type: 'line', source: 'omt', 'source-layer': 'waterway', minzoom: 6, filter: ['==', ['get', 'class'], 'river'], paint: { 'line-color': colors.water, 'line-width': 0.8 } },
            { id: 'roads', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 5.5, filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary']]], paint: { 'line-color': colors.road, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 0.5, 10, 1.6] } },
            { id: 'state-lines', type: 'line', source: 'states', paint: { 'line-color': colors.slate, 'line-opacity': 0.55, 'line-width': 0.8 } },
            { id: 'neighbours', type: 'line', source: 'regions', filter: ['!=', ['get', 'LGA_CODE21'], '37310'], paint: { 'line-color': colors.slate, 'line-width': 1, 'line-dasharray': [2, 2], 'line-opacity': 0 } },
            { id: 'wd-fill', type: 'fill', source: 'regions', filter: ['==', ['get', 'LGA_CODE21'], '37310'], paint: { 'fill-color': colors.gold, 'fill-opacity': 0 } },
            { id: 'social-fill', type: 'fill', source: 'social', paint: { 'fill-color': colors.sand, 'fill-opacity': 0 } },
            { id: 'social-line', type: 'line', source: 'social', paint: { 'line-color': colors.paper, 'line-width': 1.5, 'line-opacity': 0 } },
            { id: 'wd-line', type: 'line', source: 'regions', filter: ['==', ['get', 'LGA_CODE21'], '37310'], paint: { 'line-color': colors.forest, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 1, 7, 2.4], 'line-opacity': 0 } },
            { id: 'dots', type: 'circle', source: 'dots', paint: { 'circle-color': colors.forest, 'circle-opacity': 0, 'circle-stroke-width': 0, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, ['interpolate', ['linear'], ['get', 'people'], 1, 0.8, 20, 1.7], 9, ['interpolate', ['linear'], ['get', 'people'], 1, 1.4, 20, 3]] } },
            { id: 'places', type: 'symbol', source: 'omt', 'source-layer': 'place', filter: ['in', ['get', 'class'], ['literal', ['city', 'town']]], layout: { 'text-field': placeLabel(lang), 'text-font': ['Noto Sans Regular'], 'text-size': ['match', ['get', 'class'], 'city', 13, 12], 'text-letter-spacing': 0.02, 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 0.6 }, paint: { 'text-color': colors.ink, 'text-halo-color': colors.paper, 'text-halo-width': 1.6, 'text-opacity': 0 } },
            { id: 'town-dots', type: 'circle', source: 'omt', 'source-layer': 'place', minzoom: 6.5, filter: ['in', ['get', 'class'], ['literal', ['city', 'town']]], paint: { 'circle-radius': 2.6, 'circle-color': colors.ink, 'circle-stroke-color': colors.paper, 'circle-stroke-width': 1, 'circle-opacity': 0 } },
            { id: 'area-labels', type: 'symbol', source: 'labels', layout: { 'text-field': ['get', 'label'], 'text-font': ['Noto Sans Bold'], 'text-size': ['get', 'size'], 'text-transform': 'uppercase', 'text-letter-spacing': 0.12, 'text-max-width': 9, 'text-allow-overlap': true }, paint: { 'text-color': ['get', 'color'], 'text-halo-color': colors.paper, 'text-halo-width': 1.4, 'text-opacity': 0 } },
          ],
        },
      })
    } catch { setFailed(true); return }
    map.current = m
    m.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right')
    m.on('load', () => { m.setPadding(padding()); setReady(true) })
    m.on('error', e => { if (!m.loaded() && /style|WebGL/i.test(String(e.error?.message))) setFailed(true) })
    return () => { map.current = null; m.remove() }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- built once; language only changes labels below
  }, [])

  useEffect(() => { if (ready) map.current?.setLayoutProperty('places', 'text-field', placeLabel(lang)) }, [ready, lang])

  // Area labels: council names at step 2, SA2 values at step 6. Positions are polygon centroids of official ABS shapes.
  useEffect(() => {
    const m = map.current; if (!ready || !m) return
    const src = m.getSource('labels') as maplibregl.GeoJSONSource
    const add = async () => {
      const file = step === 6 ? '/data/social.geojson' : '/data/regions.geojson'
      const geo: Geo = await fetch(file).then(r => r.json())
      const fmt = (v: number) => v.toLocaleString(lang === 'en' ? 'en-AU' : 'es-CO', { maximumFractionDigits: 1 })
      const unit = layer === 'income' || layer === 'rent' ? 'A$' : ''
      src.setData({ type: 'FeatureCollection', features: geo.features.map(f => {
        const wd = f.properties.LGA_CODE21 === '37310'
        const label = step === 6 ? `${f.properties.SA2_NAME21}\n${unit}${fmt(f.properties[layer])}${unit ? '' : '%'}` : f.properties.LGA_NAME21
        return { type: 'Feature', geometry: { type: 'Point', coordinates: geoCentroid(f) }, properties: { label, size: step === 6 ? 12 : wd ? 14 : 11, color: step === 6 || wd ? colors.ink : colors.slate } }
      }) })
    }
    if (step === 2 || step === 6) add(); else src.setData({ type: 'FeatureCollection', features: [] })
  }, [ready, step, layer, lang])

  useEffect(() => {
    const m = map.current; if (!ready || !m) return
    try { camera(m, step) } catch { /* camera failure must never break the page */ }
    const on = (v: boolean, x = 1) => (v ? x : 0)
    m.setPaintProperty('qld', 'fill-opacity', on(step >= 1 && step <= 2, 0.55))
    m.setPaintProperty('wd-line', 'line-opacity', on(step >= 2))
    m.setPaintProperty('wd-fill', 'fill-opacity', on(step === 2, 0.28))
    m.setPaintProperty('neighbours', 'line-opacity', on(step === 2, 0.8))
    m.setPaintProperty('places', 'text-opacity', on(step === 1 || step === 3 || step === 4 || step === 5, 1))
    m.setPaintProperty('town-dots', 'circle-opacity', on(step === 3, 1))
    m.setPaintProperty('town-dots', 'circle-stroke-opacity', on(step === 3, 1))
    m.setPaintProperty('area-labels', 'text-opacity', on(step === 2 || step === 6))
    m.setPaintProperty('dots', 'circle-opacity', on(step === 4 || step === 5, 0.85))
    m.setPaintProperty('dots', 'circle-color', step === 5 ? ['match', ['get', 'cat'], 'Residential', colors.forest, 'Primary Production', colors.terracotta, colors.slate] : colors.forest)
    m.setPaintProperty('social-fill', 'fill-opacity', on(step === 6, 0.9))
    m.setPaintProperty('social-line', 'line-opacity', on(step === 6))
    const s = socialScale[layer]
    m.setPaintProperty('social-fill', 'fill-color', ['step', ['get', layer], s.colors[0], s.breaks[0], s.colors[1], s.breaks[1], s.colors[2], s.breaks[2], s.colors[3]])
  }, [ready, step, layer])

  useEffect(() => {
    const r = () => { const m = map.current; if (!m || !ready) return; try { m.stop(); m.setPadding(padding()); camera(m, step) } catch { /* ignore */ } }
    addEventListener('resize', r); return () => removeEventListener('resize', r)
  }, [ready, step])

  return <div className="atlas-map">
    <div className="atlas-canvas" ref={host} role="img" aria-label={`${t.atlas.region}: ${t.atlas.steps[step][0]}`} />
    {failed && <p className="map-error">{t.atlas.mapError}</p>}
  </div>
}
