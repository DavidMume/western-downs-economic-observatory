import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { geoCentroid, interpolateZoom } from 'd3'
import type { Council, Geo, Language } from '../types'
import { translations } from '../i18n/translations'
import { colors } from '../config/design'
import { blend, lerp, seg } from './scroll'
import { motion, reducedMotion } from '../motion/tokens'
import { S, STEPS, stageBox } from './scenes'
import type { Story } from './scroll'
maplibregl.setWorkerUrl(workerUrl)

/** Shared with the chart stage: screen positions of the audited dots, so particles can leave the map where the dots are. */
export type Bridge = { project: () => Float32Array | null; dots: Geo | null }

const WD: [[number, number], [number, number]] = [[149.0973, -28.0144], [151.6745, -25.5988]]
type Cam = { lng: number; lat: number; zoom: number }
// Camera interpolation in Web Mercator world space along a van Wijk–Nuij path (d3.interpolateZoom): pan and zoom
// are coupled the way a person would fly, instead of lerping lng/lat/zoom independently (which makes the target drift).
const toWorld = (c: Cam, W: number): [number, number, number] => { const s = Math.sin((c.lat * Math.PI) / 180); return [(c.lng + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI), W / (512 * 2 ** c.zoom)] }
const fromWorld = ([x, y, w]: number[], W: number): Cam => ({ lng: x * 360 - 180, lat: (360 / Math.PI) * Math.atan(Math.exp((0.5 - y) * 2 * Math.PI)) - 90, zoom: Math.log2(W / (512 * w)) })
// d3-interpolate v3 exposes .rho at runtime; its type definitions omit it.
const zoomPath = (rho: number) => (interpolateZoom as unknown as { rho: (r: number) => typeof interpolateZoom }).rho(rho)
const flyBetween = (a: Cam, b: Cam, t: number, W: number) => (t <= 0 ? a : t >= 1 ? b : fromWorld(zoomPath(reducedMotion() ? 0.01 : motion.camera.rho)(toWorld(a, W), toWorld(b, W))(t), W))
const name = (lang: Language): maplibregl.ExpressionSpecification => ['coalesce', ['get', `name:${lang}`], ['get', 'name:latin'], ['get', 'name']]
// Opacity of each map layer for each step (index = step). Interpolated with the same blend as the camera.
const on = (...keys: (keyof typeof S)[]) => STEPS.map((_, i) => (keys.some(k => S[k] === i) ? 1 : 0))
const LAYERS: Record<string, number[]> = {
  qld: on('queensland', 'brisbane'), capital: on('brisbane'), wdLine: on('boundary', 'towns', 'dots', 'landuse', 'reset', 'income', 'unemployment', 'seifa', 'visitor'),
  wdFill: on('boundary'), neighbours: on('boundary'), places: on('queensland', 'brisbane', 'towns', 'dots', 'landuse'), transport: on('towns'),
  dots: on('dots'), dotsCat: on('landuse'), income: on('income'), unemployment: on('unemployment'), seifa: on('seifa'), visitor: on('visitor'),
}

export default function MapStage({ story, lang, bridge, places }: { story: { current: Story }; lang: Language; bridge: { current: Bridge }; places: Council['places'] }) {
  const host = useRef<HTMLDivElement>(null), wrap = useRef<HTMLDivElement>(null), map = useRef<maplibregl.Map | null>(null)
  const [failed, setFailed] = useState(false)
  const t = translations[lang]

  useEffect(() => {
    if (!host.current) return
    let m: maplibregl.Map
    try {
      m = new maplibregl.Map({ maxTileCacheSize: 400,
        container: host.current, interactive: false, attributionControl: false, fadeDuration: 0, center: [134, -27.5], zoom: 3,
        style: {
          version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf', transition: { duration: 0, delay: 0 },
          sources: {
            omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' },
            states: { type: 'geojson', data: '/data/australia.geojson', attribution: '© ABS (CC BY 4.0)' },
            regions: { type: 'geojson', data: '/data/regions.geojson' },
            social: { type: 'geojson', data: '/data/social.geojson' },
            dots: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
            labels: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
            // Visitor economy: OpenStreetMap locality centroids from the Council's strategy and visitor pages (not venues).
            visitor: { type: 'geojson', data: { type: 'FeatureCollection', features: places.map(p => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
              properties: { name: p.name, kind: p.events.length ? 'event' : p.destination ? 'destination' : 'vic', label: p.events.length ? `${p.name}\n${p.events.map(e => e.replace(p.name + ' ', '')).join('\n')}` : p.name } })) } },
          },
          layers: [
            { id: 'bg', type: 'background', paint: { 'background-color': colors.paper } },
            { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': colors.water } },
            { id: 'qld', type: 'fill', source: 'states', filter: ['==', ['get', 'STE_CODE21'], '3'], paint: { 'fill-color': colors.sand, 'fill-opacity': 0 } },
            { id: 'rivers', type: 'line', source: 'omt', 'source-layer': 'waterway', minzoom: 6, filter: ['==', ['get', 'class'], 'river'], paint: { 'line-color': colors.water, 'line-width': 0.8 } },
            { id: 'roads', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 5, filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary']]], paint: { 'line-color': colors.road, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 0.5, 10, 1.6] } },
            { id: 'roads-hi', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 5, filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary']]], paint: { 'line-color': colors.goldDark, 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 1, 10, 2.6], 'line-opacity': 0 } },
            { id: 'rail', type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: 5, filter: ['==', ['get', 'class'], 'rail'], paint: { 'line-color': colors.charcoal, 'line-width': 1.2, 'line-dasharray': [3, 2], 'line-opacity': 0 } },
            { id: 'state-lines', type: 'line', source: 'states', paint: { 'line-color': colors.slate, 'line-opacity': 0.55, 'line-width': 0.8 } },
            { id: 'neighbours', type: 'line', source: 'regions', filter: ['!=', ['get', 'LGA_CODE21'], '37310'], paint: { 'line-color': colors.slate, 'line-width': 1, 'line-dasharray': [2, 2], 'line-opacity': 0 } },
            { id: 'wd-fill', type: 'fill', source: 'regions', filter: ['==', ['get', 'LGA_CODE21'], '37310'], paint: { 'fill-color': colors.gold, 'fill-opacity': 0 } },
            ...(['income', 'unemployment', 'seifa'] as const).map(k => ({ id: `social-${k}`, type: 'fill' as const, source: 'social', paint: { 'fill-color': SOCIAL[k], 'fill-opacity': 0 } })),
            { id: 'social-line', type: 'line', source: 'social', paint: { 'line-color': colors.paper, 'line-width': 1.5, 'line-opacity': 0 } },
            { id: 'wd-line', type: 'line', source: 'regions', filter: ['==', ['get', 'LGA_CODE21'], '37310'], paint: { 'line-color': colors.forest, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 1, 7, 2.4], 'line-opacity': 0 } },
            { id: 'dots', type: 'circle', source: 'dots', paint: { 'circle-color': colors.forest, 'circle-opacity': 0, 'circle-radius': DOT_R } },
            { id: 'dots-cat', type: 'circle', source: 'dots', paint: { 'circle-color': ['match', ['get', 'cat'], 'Residential', colors.forest, 'Primary Production', colors.terracotta, colors.slate], 'circle-opacity': 0, 'circle-radius': DOT_R } },
            { id: 'places', type: 'symbol', source: 'omt', 'source-layer': 'place', filter: ['all', ['in', ['get', 'class'], ['literal', ['city', 'town']]], ['!=', ['get', 'name'], 'Brisbane']], layout: { 'text-field': name(lang), 'text-font': ['Noto Sans Regular'], 'text-size': ['match', ['get', 'class'], 'city', 13, 12], 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 0.6 }, paint: { 'text-color': colors.ink, 'text-halo-color': colors.paper, 'text-halo-width': 1.6, 'text-opacity': 0 } },
            { id: 'capital', type: 'symbol', source: 'omt', 'source-layer': 'place', filter: ['==', ['get', 'name'], 'Brisbane'], layout: { 'text-field': name(lang), 'text-font': ['Noto Sans Bold'], 'text-size': 17, 'text-anchor': 'left', 'text-offset': [0.8, 0], 'icon-allow-overlap': true, 'text-allow-overlap': true }, paint: { 'text-color': colors.forest, 'text-halo-color': colors.paper, 'text-halo-width': 2, 'text-opacity': 0 } },
            { id: 'visitor-pt', type: 'circle', source: 'visitor', paint: { 'circle-color': ['match', ['get', 'kind'], 'event', colors.terracotta, 'destination', colors.gold, colors.forest], 'circle-radius': ['match', ['get', 'kind'], 'event', 8, 6], 'circle-stroke-color': colors.paper, 'circle-stroke-width': 2, 'circle-opacity': 0, 'circle-stroke-opacity': 0 } },
            { id: 'visitor-label', type: 'symbol', source: 'visitor', layout: { 'text-field': ['get', 'label'], 'text-font': ['Noto Sans Bold'], 'text-size': 11.5, 'text-max-width': 12, 'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': 0.9, 'text-justify': 'auto' }, paint: { 'text-color': colors.ink, 'text-halo-color': colors.paper, 'text-halo-width': 1.6, 'text-opacity': 0 } },
            { id: 'labels', type: 'symbol', source: 'labels', layout: { 'text-field': ['get', 'label'], 'text-font': ['Noto Sans Bold'], 'text-size': 12.5, 'text-max-width': 10, 'text-line-height': 1.3, 'text-allow-overlap': true }, paint: { 'text-color': colors.ink, 'text-halo-color': colors.paper, 'text-halo-width': 1.4, 'text-opacity': 0 } },
          ],
        },
      })
    } catch { setFailed(true); return }
    map.current = m
    m.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right')
    let fit: Cam = { lng: 150.4, lat: -26.8, zoom: 7 }, loaded = false, raf = 0, labelKey = '', lastCam = '', shownVis = -1, cw = innerWidth
    let keyframes: Cam[] = []
    const cams = (): Cam[] => keyframes
    const buildCams = (): Cam[] => {
      const phone = innerWidth < 600
      const aus = { lng: 134, lat: -27.5, zoom: phone ? 2.3 : innerWidth < 1000 ? 2.9 : 3.2 }, qld = { lng: 145.5, lat: -21.5, zoom: phone ? 3.4 : 4.4 }
      const seq = { lng: 151.6, lat: -27, zoom: phone ? 5.2 : 6.1 }, towns = fit
      const byKey: Record<string, Cam> = { opening: aus, queensland: qld, brisbane: seq, towns }
      return STEPS.map(s => byKey[s.key] ?? fit)
    }
    const refit = () => {
      const W = innerWidth, H = m.getContainer().clientHeight, b = stageBox(W, H); cw = m.getContainer().clientWidth
      m.setPadding(W < 1000 ? { top: 24, bottom: 12, left: 12, right: 12 } : { top: 70, bottom: 50, left: b.x, right: 50 })
      const c = m.cameraForBounds(WD); if (c?.center) { const ll = maplibregl.LngLat.convert(c.center); fit = { lng: ll.lng, lat: ll.lat, zoom: Math.min(c.zoom ?? 7, 8) }
      keyframes = buildCams() }
    }
    const last: Record<string, number> = {}
    const paint = (layer: string, prop: string, v: number) => { const key = layer + prop; if (Math.abs((last[key] ?? -1) - v) < 0.004) return; last[key] = v; m.setPaintProperty(layer, prop as never, v as never) }
    const frame = (pos: number) => {
      if (!loaded) return
      const { i, j, t, f, w } = blend(pos)
      // Nothing to do while the map is fully hidden behind a chart scene.
      const vis = STEPS.reduce((s, st, k) => s + (st.stage === 'map' ? w(k) : 0), 0)
      if (wrap.current && Math.abs(vis - shownVis) > 0.002) { shownVis = vis; wrap.current.style.opacity = vis.toFixed(3) }
      if (vis < 0.001) return
      const c = cams(), cam = flyBetween(c[i], c[j], t, cw)
      const camKey = `${cam.lng.toFixed(5)},${cam.lat.toFixed(5)},${cam.zoom.toFixed(4)}`
      if (camKey !== lastCam) { lastCam = camKey; m.jumpTo({ center: [cam.lng, cam.lat], zoom: cam.zoom }) }
      const op = (k: string) => lerp(LAYERS[k][i], LAYERS[k][j], t)
      paint('qld', 'fill-opacity', op('qld') * 0.6); paint('capital', 'text-opacity', op('capital'))
      paint('wd-line', 'line-opacity', op('wdLine')); paint('wd-fill', 'fill-opacity', op('wdFill') * 0.3); paint('neighbours', 'line-opacity', op('neighbours') * 0.8)
      paint('places', 'text-opacity', op('places')); paint('roads-hi', 'line-opacity', op('transport') * 0.8); paint('rail', 'line-opacity', op('transport'))
      // Dots emerge progressively within the "dots" step, in a fixed pseudo-random order (no place is favoured).
      const thr = i < S.dots ? 0 : i === S.dots ? seg(f, 0.05, 0.6) : 1
      const key = thr.toFixed(2) + op('dots').toFixed(2)
      if (key !== labelKey) { labelKey = key; m.setPaintProperty('dots', 'circle-opacity', ['case', ['<', ['get', 'rank'], thr], 0.85 * op('dots'), 0]) }
      paint('dots-cat', 'circle-opacity', op('dotsCat') * 0.85)
      const vv = op('visitor'); paint('visitor-pt', 'circle-opacity', vv); paint('visitor-pt', 'circle-stroke-opacity', vv); paint('visitor-label', 'text-opacity', vv)
      for (const k of ['income', 'unemployment', 'seifa']) paint(`social-${k}`, 'fill-opacity', op(k) * 0.9)
      const social = op('income') + op('unemployment') + op('seifa')
      paint('social-line', 'line-opacity', social); paint('labels', 'text-opacity', social + op('neighbours'))
      const want = w(S.boundary) > 0.5 ? 'lga' : [S.income, S.unemployment, S.seifa].includes(t < 0.5 ? i : j) ? STEPS[t < 0.5 ? i : j].key : ''
      setLabels(want)
    }
    let shown = '', regions: Geo | null = null, social: Geo | null = null
    const setLabels = (want: string) => {
      if (want === shown || !regions || !social) return; shown = want
      const fmt = (v: number) => v.toLocaleString(lang === 'en' ? 'en-AU' : 'es-CO', { maximumFractionDigits: 1 })
      const src = want === 'lga' ? regions : want ? social : null
      ;(m.getSource('labels') as maplibregl.GeoJSONSource).setData({ type: 'FeatureCollection', features: (src?.features ?? []).map(g => ({ type: 'Feature', geometry: { type: 'Point', coordinates: geoCentroid(g) }, properties: {
        label: want === 'lga' ? g.properties.LGA_NAME21 : `${g.properties.SA2_NAME21}\n${want === 'income' ? 'A$' + fmt(g.properties.income) : want === 'unemployment' ? fmt(g.properties.unemployment) + '%' : `IRSD ${fmt(g.properties.irsd)} · D${g.properties.irsdDecile}`}` } })) })
    }
    // The map is not interactive (interactive: false): the canvas is an image with a text label, outside the tab order.
    // The host carries no role, so the licence attribution links stay reachable (no interactive content inside role=img).
    m.getCanvas().removeAttribute('tabindex'); m.getCanvas().setAttribute('role', 'img'); m.getCanvas().setAttribute('aria-label', t.story.mapLabel)
    m.on('load', async () => {
      refit(); loaded = true
      const [dots, r, s] = await Promise.all(['/data/population-dots.geojson', '/data/regions.geojson', '/data/social.geojson'].map(u => fetch(u).then(x => x.json())))
      dots.features.forEach((d: { properties: Record<string, number> }, k: number) => { d.properties.rank = ((k * 2654435761) >>> 0) / 2 ** 32 })
      regions = r; social = s; bridge.current.dots = dots
      ;(m.getSource('dots') as maplibregl.GeoJSONSource).setData(dots)
      frame(story.current.pos)
      // Tile warm-up: while the reader is still on the opening (map under the tint), visit each keyframe camera
      // once so its tiles are cached before the scroll-driven flight reaches it. Skipped if the story has moved on.
      if (story.current.pos < 0.6) {
        for (const cam of [...new Set(cams().slice(1, 6).map(c => JSON.stringify(c)))].map(c => JSON.parse(c) as Cam)) {
          if (story.current.pos >= 0.6) break
          m.jumpTo({ center: [cam.lng, cam.lat], zoom: cam.zoom })
          await new Promise<void>(r => { const done = () => { clearTimeout(to); r() }, to = setTimeout(done, 1500); m.once('idle', done) })
        }
        lastCam = ''; frame(story.current.pos)
      }
      host.current?.classList.add('is-ready') // fade in only once the current view's tiles are warm
    })
    m.on('error', e => { if (!m.loaded() && /style|WebGL/i.test(String(e.error?.message))) setFailed(true) })
    // Screen positions of every dot under the current camera (used only around the map-to-chart hand-off).
    bridge.current.project = () => {
      const d = bridge.current.dots; if (!loaded || !d) return null
      const out = new Float32Array(d.features.length * 2)
      d.features.forEach((g, k) => { const p = m.project(g.geometry.coordinates); out[2 * k] = p.x; out[2 * k + 1] = p.y })
      return out
    }
    const listener = (pos: number) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { try { frame(pos) } catch { /* a camera error must never break the page */ } }) }
    const listeners = story.current.listeners; listeners.add(listener)
    const onResize = () => { refit(); lastCam = ''; listener(story.current.pos) }
    addEventListener('resize', onResize)
    return () => { listeners.delete(listener); removeEventListener('resize', onResize); cancelAnimationFrame(raf); map.current = null; m.remove() }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one persistent map; language only changes labels below
  }, [])

  useEffect(() => {
    const m = map.current; if (!m) return
    m.getCanvas().setAttribute('aria-label', t.story.mapLabel)
    const apply = () => { m.setLayoutProperty('places', 'text-field', name(lang)); m.setLayoutProperty('capital', 'text-field', name(lang)) }
    if (m.isStyleLoaded()) apply(); else m.once('load', apply)
  }, [lang, t.story.mapLabel])

  return <div className="stage-map" ref={wrap}>
    <div className="stage-canvas-map" ref={host} />
    {failed && <p className="map-error">{t.story.mapError}</p>}
  </div>
}

const DOT_R: maplibregl.ExpressionSpecification = ['interpolate', ['linear'], ['zoom'], 6, ['interpolate', ['linear'], ['get', 'people'], 1, 0.8, 20, 1.7], 9, ['interpolate', ['linear'], ['get', 'people'], 1, 1.4, 20, 3]]
const ramp = ['#E8DDCB', '#B9C2A6', '#6F8F79', '#173D35'], warm = ['#EFE0CF', '#DDB096', '#C5866A', '#8F4A33']
// Fixed classes for the four SA2s (legend in the step card shows the same breaks). SEIFA: lower decile = more disadvantaged.
export const SOCIAL: Record<'income' | 'unemployment' | 'seifa', maplibregl.ExpressionSpecification> = {
  income: ['step', ['get', 'income'], ramp[0], 1100, ramp[1], 1300, ramp[2], 1500, ramp[3]],
  unemployment: ['step', ['get', 'unemployment'], warm[0], 3, warm[1], 4, warm[2], 6, warm[3]],
  seifa: ['step', ['get', 'irsdDecile'], warm[3], 2, warm[2], 3, warm[1], 5, warm[0]],
}
