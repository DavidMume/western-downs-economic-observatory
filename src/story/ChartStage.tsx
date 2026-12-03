import { useEffect, useRef } from 'react'
import type { Data, Language, Region } from '../types'
import { translations } from '../i18n/translations'
import { colors, statusStyle } from '../config/design'
import { blend, clamp, lerp, seg, type Story } from './scroll'
import { ease, motion } from '../motion/tokens'
import { S, STEPS, stageBox, type Box } from './scenes'
import type { Bridge } from './MapStage'
import { numberFormat } from '../charts/Charts'
import { strategyText } from '../i18n/strategy'

// Particle universes are explicit and never linked to each other:
//   Mesh Block dots (location, up to 20 people) → age table dots (≈20 people, no location) → job dots (≈10 workers).
// Counts are rounded per group, and each reset is labelled on the canvas.
const N = 1960
const AGE_UNIT = 20, JOB_UNIT = 10
const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const C = { forest: hex(colors.forest), gold: hex(colors.gold), terra: hex(colors.terracotta), slate: hex(colors.slate), teal: hex('#3F7A68'), grey: hex('#8C948F') }
const rand = (k: number, salt: number) => (((k + 1) * 2654435761 ^ (salt * 40503)) >>> 0) / 2 ** 32
// Opportunity matrix categories (ANZSIC divisions grouped as in scripts/process_development.py).
const CAT = { primary: C.gold, industrial: C.terra, population: C.slate, business: C.teal }
const industryColor = (id: string) => (id === 'A' ? C.gold : id === 'B' ? C.terra : id === 'D' ? C.teal : C.slate)
type Layout = Float32Array // per particle: x, y, r, alpha, red, green, blue
const F = 7

/** Age bands with 85+ merged, from youngest; dot counts per sex rounded to whole dots. */
function ageRows(r: Region) {
  const rows = r.age.slice(0, 17).map(a => ({ age: a.age, m: a.male, f: a.female }))
  const old = r.age.slice(17); rows.push({ age: '85+', m: old.reduce((s, a) => s + a.male, 0), f: old.reduce((s, a) => s + a.female, 0) })
  return rows
}

export default function ChartStage({ data, lang, story, bridge }: { data: Data; lang: Language; story: { current: Story }; bridge: { current: Bridge } }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = canvas.current!, ctx = cv.getContext('2d')!
    const tr = translations[lang], c = tr.story.c
    const fmt = (v: number, d = 0) => numberFormat(lang, d).format(v)
    const wd = data.regions.find(r => r.code === 'LGA37310')!, q = data.regions.find(r => r.code === '3')!
    const ages = ageRows(wd), qAges = ageRows(q)
    const ageDots = ages.map(a => [Math.round(a.m / AGE_UNIT), Math.round(a.f / AGE_UNIT)])
    const M = ageDots.reduce((s, [m, f]) => s + m + f, 0), ageTotal = ages.reduce((s, a) => s + a.m + a.f, 0)
    const inds = [...wd.industries].sort((a, b) => b.workplace - a.workplace)
    const jobDots = inds.map(s => Math.round(s.workplace / JOB_UNIT)), E = jobDots.reduce((s, n) => s + n, 0)
    const jobs = inds.reduce((s, i) => s + i.workplace, 0), qJobs = q.industries.reduce((s, i) => s + i.workplace, 0)
    const qShare = Object.fromEntries(q.industries.map(i => [i.id, i.workplace / qJobs]))
    let W = 0, H = 0, box: Box, layouts: Layout[] = [], raf = 0
    const co = data.council, sc = strategyText[lang].c, stx = strategyText[lang]
    const TG = Object.fromEntries(co.targets.map(x => [x.id, x]))
    const PILLAR_COL: Record<string, string> = { jobs: colors.forest, live: colors.slate, pop: colors.goldDark, prod: colors.terracotta, sust: '#3F7A68' }

    const blank = () => new Float32Array(N * F)
    const set = (L: Layout, k: number, x: number, y: number, r: number, a: number, col: number[]) => { const o = k * F; L[o] = x; L[o + 1] = y; L[o + 2] = r; L[o + 3] = a; L[o + 4] = col[0]; L[o + 5] = col[1]; L[o + 6] = col[2] }

    // ── Layout builders (target state of the particles at each chart step) ──
    const pyramidGeom = () => {
      const rows = ages.length, rh = box.h * 0.84 / rows, gap = Math.max(W < 600 ? 40 : 26, box.w * 0.06), cx = box.x + box.w * (W < 1000 ? 0.42 : 0.44)
      const maxCols = Math.max(...ageDots.flat().map(n => Math.ceil(n / 2)))
      const s = Math.min(rh / 2, (box.w * 0.36 - gap / 2) / maxCols), top = box.y + box.h * 0.1
      const rowY = (b: number) => top + (rows - 1 - b) * rh
      return { rh, gap, cx, s, rowY }
    }
    /** Population line geometry; `s` stretches the axes from 2001–2025 / 27–37k to 2001–2046 / 27–42k for the outlook. */
    const lineGeom = (s = 0) => {
      const x0 = box.x + 52, x1 = box.x + box.w - (W < 1000 ? 120 : 170), y0 = box.y + box.h * 0.12, y1 = box.y + box.h * 0.82
      return { x: (yr: number) => lerp(x0, x1, (yr - 2001) / (24 + 21 * s)), yAbs: (v: number) => lerp(y1, y0, (v - 27000) / (10000 + 5000 * s)), yIdx: (v: number) => lerp(y1, y0, (v - 90) / 80), x0, x1, y0, y1 }
    }
    const dev = data.development, matrix = dev.matrix.industries, matrixById = Object.fromEntries(matrix.map(m => [m.id, m]))
    const matrixGeom = () => {
      const maxE = Math.max(...matrix.map(m => m.employment)), rMax = Math.min(box.w, box.h) * (W < 1000 ? 0.05 : 0.055)
      // The right margin leaves room for the largest bubble at the top of the LQ range.
      const x0 = box.x + (W < 1000 ? 34 : 56), x1 = box.x + box.w - rMax - (W < 1000 ? 4 : 12), y0 = box.y + box.h * 0.1, y1 = box.y + box.h * (W < 1000 ? 0.76 : 0.86)
      return { x0, x1, y0, y1, x: (lq: number) => lerp(x0, x1, (Math.log2(clamp(lq, 0.125, 8)) + 3) / 6), y: (v: number) => lerp(y1, y0, (v + 60) / 100), r: (e: number) => rMax * Math.sqrt(e / maxE) }
    }
    // Matrix labels: placed once per layout, greedily, so no two labels overlap; the data table lists every industry.
    let labels: Record<string, { show: boolean; left: boolean }> = {}
    const placeLabels = () => {
      const g = matrixGeom(), boxes: number[][] = []
      ctx.font = `600 ${fs() - 2}px 'Inter Variable', system-ui, sans-serif`; lastFont = ctx.font
      labels = {}
      ;[...matrix].sort((a, b) => b.employment - a.employment).forEach(m => {
        const r = g.r(m.employment), y = g.y(m.relGrowth), wd = ctx.measureText(tr.story.ind[m.id as keyof typeof tr.story.ind]).width, h = fs()
        const free = (bx: number[]) => bx[0] > 2 && bx[2] < W - 4 && !boxes.some(o => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1])
        const right = [g.x(m.lq) + r + 4, y - h / 2, g.x(m.lq) + r + 4 + wd, y + h / 2], left = [g.x(m.lq) - r - 4 - wd, y - h / 2, g.x(m.lq) - r - 4, y + h / 2]
        const side = free(right) ? right : free(left) ? left : null
        if (side) boxes.push(side)
        labels[m.id] = { show: !!side, left: side === left }
      })
    }
    const rowsGeom = () => {
      const labelW = W < 1000 ? Math.min(120, box.w * 0.34) : 190, rh = box.h * 0.9 / inds.length
      const x0 = box.x + labelW, barW = box.w - labelW - 64, s = Math.min(rh / 3.1, (barW * 3) / Math.max(...jobDots))
      return { labelW, rh, x0, barW, s, rowY: (k: number) => box.y + box.h * 0.06 + k * rh }
    }
    const build = () => {
      layouts = STEPS.map(() => blank())
      const sAt = (key: keyof typeof S) => layouts[S[key]]
      // Dataset reset: the age table as a neutral block of dots.
      { const L = sAt('reset'), cols = Math.ceil(Math.sqrt(M * box.w / box.h)), rows = Math.ceil(M / cols), s = Math.min(box.w / cols, box.h * 0.8 / rows)
        for (let k = 0; k < M; k++) set(L, k, box.x + (box.w - cols * s) / 2 + (k % cols + 0.5) * s, box.y + box.h * 0.12 + Math.floor(k / cols) * s, s * 0.32, 0.9, C.slate) }
      // Pyramid by sex, then by age group.
      { const g = pyramidGeom(); let k = 0
        ageDots.forEach(([nm, nf], b) => {
          for (const [n, side] of [[nm, -1], [nf, 1]] as const) for (let d = 0; d < n; d++, k++) {
            const x = g.cx + side * (g.gap / 2 + (Math.floor(d / 2) + 0.5) * g.s), y = g.rowY(b) + (d % 2 + 0.5) * g.s
            const grp = b < 3 ? C.gold : b < 13 ? C.forest : C.terra
            set(sAt('pyramid'), k, x, y, g.s * 0.36, 0.95, side < 0 ? C.forest : C.gold)
            set(sAt('groups'), k, x, y, g.s * 0.36, 0.95, grp)
          }
        }) }
      // Particles settle on the ERP line and dissolve into it.
      { const g = lineGeom(), pts = Object.entries(wd.erp.series).map(([y, v]) => [g.x(+y), g.yAbs(v)])
        for (let k = 0; k < M; k++) { const u = (k / M) * (pts.length - 1), a = Math.floor(u), b = Math.min(a + 1, pts.length - 1), fr = u - a
          set(sAt('erp'), k, lerp(pts[a][0], pts[b][0], fr), lerp(pts[a][1], pts[b][1], fr), 1.5, 0, C.forest) } }
      // New universe: jobs located in the region.
      { const cx = box.x + box.w / 2, cy = box.y + box.h * 0.5, R = Math.min(box.w, box.h) * 0.42
        let k = 0
        const cols = W < 1000 ? 4 : 5, rows = Math.ceil(inds.length / cols), cw = box.w / cols, chh = box.h / rows
        const sp = Math.min(4.2, Math.min(cw, chh) * 0.4 / Math.sqrt(Math.max(...jobDots)))
        const g = rowsGeom()
        inds.forEach((ind, n) => {
          const col = industryColor(ind.id), ccx = box.x + (n % cols + 0.5) * cw, ccy = box.y + (Math.floor(n / cols) + 0.42) * chh
          for (let d = 0; d < jobDots[n]; d++, k++) {
            const ang = rand(k, 1) * Math.PI * 2, rr = R * Math.sqrt(rand(k, 2))
            set(sAt('workers'), k, cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * 0.8, 2, 0.85, C.grey)
            const pa = d * 2.39996, pr = sp * Math.sqrt(d) * 0.95
            set(sAt('clusters'), k, ccx + Math.cos(pa) * pr, ccy + Math.sin(pa) * pr, sp * 0.42, 0.92, col)
            const bx = g.x0 + (Math.floor(d / 3) + 0.5) * g.s, by = g.rowY(n) + (d % 3 + 0.5) * g.s
            set(sAt('bars'), k, bx, by, g.s * 0.38, 0.95, col)
            set(sAt('shares'), k, bx, by, g.s * 0.38, 0, col)
          }
        }) }
      // Steps without their own particles inherit the nearest previous positions, invisible.
      for (let i = 0; i < STEPS.length; i++) if (!OWN.has(STEPS[i].key)) { const src = layouts[Math.max(0, i - 1)]; layouts[i].set(src); for (let k = 0; k < N; k++) layouts[i][k * F + 3] = 0 }
    }
    const OWN = new Set(['reset', 'pyramid', 'groups', 'erp', 'workers', 'clusters', 'bars', 'shares'])
    // Map hand-off: leaving the social-geography map, particles re-emerge exactly where the audited Mesh Block dots
    // are on screen (same camera as the settlement steps), in their land-use colours, then regroup as the age table.
    let projected = false
    const refreshMapLayout = () => {
      if (projected) return
      const p = bridge.current.project(), d = bridge.current.dots; if (!p || !d) return
      projected = true
      const L = layouts[S.reset - 1]
      d.features.forEach((g, k) => { const cat = g.properties.cat; set(L, k, p[2 * k], p[2 * k + 1], 1.6, 0.85, cat === 'Residential' ? C.forest : cat === 'Primary Production' ? C.terra : C.slate) })
    }

    let quality = 1, slow = 0, frames = 0, lastPos = -1, lastW = 0, lastFont = '', ghost = 0
    // Layouts are in CSS pixels, so a pixel-ratio change only resizes the backing store; a size change rebuilds layouts.
    const sizeCanvas = () => { const dpr = Math.min(2, devicePixelRatio || 1) * quality; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); lastPos = -1; lastFont = '' }
    const resize = () => {
      projected = false; W = cv.clientWidth; H = cv.clientHeight; box = stageBox(W, H); sizeCanvas(); build(); placeLabels()
    }

    // ── Drawing helpers ──
    const fs = () => (W < 1000 ? 11 : 13)
    const text = (s: string, x: number, y: number, o: { size?: number; weight?: number; color?: string; align?: CanvasTextAlign; alpha?: number; serif?: boolean; max?: number } = {}) => {
      if ((o.alpha ?? 1) < 0.01 && !ghost) return
      ctx.globalAlpha = ghost ? 0.001 : o.alpha ?? 1; ctx.fillStyle = o.color ?? colors.ink; ctx.textAlign = o.align ?? 'left'; ctx.textBaseline = 'middle'
      const font = `${o.weight ?? 500} ${o.size ?? fs()}px ${o.serif ? "'Source Serif 4 Variable', Georgia, serif" : "'Inter Variable', system-ui, sans-serif"}`
      if (font !== lastFont) { ctx.font = font; lastFont = font } // font parsing is costly; set only on change
      if (o.max) ctx.fillText(s, x, y, o.max); else ctx.fillText(s, x, y)
      ctx.globalAlpha = 1
    }
    const rect = (x: number, y: number, w: number, h: number, col: string, a = 1) => { if (a < 0.01) return; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1 }
    const line = (pts: number[][], col: string, width: number, a = 1, dash: number[] = []) => { if (a < 0.01 || pts.length < 2) return; ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.beginPath(); pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1 }
    /** Text never cross-fades in place: it fades out over the first half of a transition and in over the second. */
    const ta = (a: number) => seg(a, 0.5, 1)
    /** Titles shrink to fit the stage width (long Spanish titles on phones); sizes are cached per string and width. */
    const fit = new Map<string, number>()
    const title = (s: string, a: number) => {
      const key = s + W; let size = fit.get(key)
      if (size === undefined) { size = fs() + 1; ctx.font = `600 ${size}px 'Inter Variable', system-ui, sans-serif`; lastFont = ctx.font; const room = W - box.x - 12, wd = ctx.measureText(s).width; if (wd > room) size = Math.max(9, Math.floor(size * room / wd * 10) / 10); fit.set(key, size) }
      text(s, box.x, box.y - 30, { size, weight: 600, color: colors.goldDark, alpha: ta(a) })
    }
    /** Cross-fades two titles by u (0 → first, 1 → second) so labels never swap abruptly. */
    const title2 = (a: string, b: string, u: number, vis: number) => { title(a, Math.min(vis, 1 - u)); title(b, Math.min(vis, u)) }

    const draw = (pos: number) => {
      if (pos === lastPos && W === lastW) return
      lastPos = pos; lastW = W
      const b = blend(pos), { i, j, t, f, w } = b
      const lp = (k: number) => (k === i ? f : k < i ? 1 : 0)
      const chartVis = STEPS.reduce((s, st, k) => s + (st.stage === 'chart' ? w(k) : 0), 0)
      if (!ghost) cv.style.opacity = String(chartVis)
      ctx.clearRect(0, 0, W, H)
      if (chartVis < 0.01 && !(i === S.reset - 1)) return
      if (i === S.reset - 1 || (i === S.reset && t === 0 && f < 0.05)) refreshMapLayout()

      // Particles
      const A = layouts[i], B = layouts[j]; let lastKey = -1
      for (let k = 0; k < N; k++) {
        const o = k * F, a = lerp(A[o + 3], B[o + 3], t); if (a < 0.02) continue
        const r = lerp(A[o + 4], B[o + 4], t) | 0, g = lerp(A[o + 5], B[o + 5], t) | 0, bl = lerp(A[o + 6], B[o + 6], t) | 0, key = (r << 16) | (g << 8) | bl
        if (key !== lastKey) { lastKey = key; ctx.fillStyle = `rgb(${r},${g},${bl})` }
        ctx.globalAlpha = a
        ctx.beginPath(); ctx.arc(lerp(A[o], B[o], t), lerp(A[o + 1], B[o + 1], t), Math.max(0.6, lerp(A[o + 2], B[o + 2], t)), 0, 6.2832); ctx.fill()
      }
      ctx.globalAlpha = 1

      // Dataset reset (age table)
      const wr = w(S.reset)
      title(c.ageUnit, Math.max(wr, w(S.pyramid), w(S.groups)))
      text(`${fmt(M)} ${c.dots} ≈ ${fmt(ageTotal)} ${c.people}`, box.x, box.y - 8, { size: fs(), color: colors.muted, alpha: ta(Math.max(wr, w(S.pyramid), w(S.groups))) })
      text(c.resetNote, box.x + box.w / 2, box.y + box.h * 0.94, { align: 'center', alpha: wr, color: colors.muted })

      // Pyramid labels, Queensland outline, age groups
      const pv = w(S.pyramid) + w(S.groups)
      if (pv > 0.01) {
        const g = pyramidGeom()
        ages.forEach((a, k) => { if (k % 2 === 0) text(a.age, g.cx, g.rowY(k) + g.s, { align: 'center', size: fs() - 1, color: colors.muted, alpha: pv }) })
        text(c.male, g.cx - g.gap, box.y + box.h * 0.04, { align: 'right', weight: 600, alpha: w(S.pyramid) })
        text(c.female, g.cx + g.gap, box.y + box.h * 0.04, { weight: 600, alpha: w(S.pyramid) })
        const wg = w(S.groups)
        if (wg > 0.01) {
          const qTot = qAges.reduce((s, a) => s + a.m + a.f, 0)
          for (const side of [-1, 1]) line(qAges.flatMap((a, k) => { const n = ((side < 0 ? a.m : a.f) / qTot) * ageTotal / AGE_UNIT, x = g.cx + side * (g.gap / 2 + Math.ceil(n / 2) * g.s); return [[x, g.rowY(k) + 2 * g.s], [x, g.rowY(k)]] }), colors.charcoal, 1.3, wg)
          const gx = box.x + box.w - 4
          ;[[c.young, wd.young, colors.goldDark, 1], [c.working, wd.workingAge, colors.forest, 7.5], [c.old, wd.old, colors.terracotta, 15.5]].forEach(([lab, v, col, row]) =>
            text(`${lab} · ${fmt(v as number)}`, gx, g.rowY(row as number), { align: 'right', weight: 600, color: col as string, alpha: wg }))
          text(c.qldOutline, W < 1000 ? box.x : box.x + box.w / 2, box.y + box.h * 0.98, { align: W < 1000 ? 'left' : 'center', size: fs() - (W < 1000 ? 2.5 : 1), color: colors.muted, alpha: wg })
        }
      }

      // Population over time: ERP absolute → indexed (2001 = 100) with Queensland
      // One population chart for three steps: absolute ERP → indexed against Queensland → back to absolute with the
      // axes stretched to 2046, where the outlook scene adds the projection band. The line itself is never redrawn.
      const ev = w(S.erp) + w(S.index) + w(S.outlook)
      if (ev > 0.01) {
        const sx = i === S.index ? seg(t, 0.5, 1) : i >= S.outlook ? 1 : 0, g = lineGeom(sx), u = i === S.erp ? t : i === S.index ? 1 - seg(t, 0, 0.5) : 0, prog = i === S.erp ? seg(f, 0.04, 0.42) : i > S.erp ? 1 : 0
        const series = Object.entries(wd.erp.series).map(([y, v]) => ({ y: +y, v, idx: (100 * v) / wd.erp.series['2001'] }))
        const qs = Object.entries(q.erp.series).map(([y, v]) => ({ y: +y, idx: (100 * v) / q.erp.series['2001'] }))
        const yv = (p: { v: number; idx: number }) => lerp(g.yAbs(p.v), g.yIdx(p.idx), u), upto = 2001 + prog * 24
        title(c.erpTitle, Math.min(ev, (1 - u) * (1 - sx))); title(c.indexTitle, Math.min(ev, u)); title(c.outlookTitle, Math.min(ev, sx))
        ;[28000, 31000, 34000, 37000].forEach(v => { line([[g.x0, g.yAbs(v)], [g.x1, g.yAbs(v)]], colors.grid, 1, ev * ta((1 - u) * (1 - sx))); text(fmt(v), g.x0 - 8, g.yAbs(v), { align: 'right', size: fs() - 1, color: colors.muted, alpha: ev * ta((1 - u) * (1 - sx)) }) })
        ;[30000, 35000, 40000].forEach(v => { line([[g.x0, g.yAbs(v)], [g.x1, g.yAbs(v)]], colors.grid, 1, ev * ta(sx)); text(fmt(v), g.x0 - 8, g.yAbs(v), { align: 'right', size: fs() - 1, color: colors.muted, alpha: ev * ta(sx) }) })
        ;[100, 125, 150].forEach(v => { line([[g.x0, g.yIdx(v)], [g.x1, g.yIdx(v)]], colors.grid, 1, ev * ta(u)); text(String(v), g.x0 - 8, g.yIdx(v), { align: 'right', size: fs() - 1, color: colors.muted, alpha: ev * ta(u) }) })
        ;[2001, 2011, 2021].forEach(y => text(String(y), g.x(y), g.y1 + 18, { align: 'center', size: fs() - 1, color: colors.muted, alpha: ev }))
        text('2025', g.x(2025), g.y1 + 18, { align: 'center', size: fs() - 1, color: colors.muted, alpha: ev * ta(1 - sx) })
        ;[2031, 2046].forEach(y => text(String(y), g.x(y), g.y1 + 18, { align: 'center', size: fs() - 1, color: colors.muted, alpha: ev * ta(sx) }))
        const drawn = series.filter(p => p.y <= upto)
        line(drawn.map(p => [g.x(p.y), yv(p)]), colors.forest, 3, ev)
        wd.history.forEach(h => { if (h.year > upto) return; const x = g.x(h.year), y = g.yAbs(h.population)
          ctx.globalAlpha = ev * (1 - u) * (1 - sx); ctx.strokeStyle = colors.terracotta; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.28); ctx.stroke(); ctx.globalAlpha = 1 })
        text(c.censusRings, g.x(2011), g.yAbs(33500) - 20, { size: fs() - 1, color: colors.terracotta, alpha: ev * ta((1 - u) * (1 - sx)) * seg(prog, 0.45, 0.6) })
        const qp = i === S.index ? seg(f, 0.04, 0.42) : i > S.index ? 1 : 0
        line(qs.filter(p => p.y <= 2001 + qp * 24).map(p => [g.x(p.y), g.yIdx(p.idx)]), colors.slate, 2.2, ev * u, [6, 4])
        const last = series[series.length - 1], qlast = qs[qs.length - 1]
        if (upto >= 2025) text(u < 0.5 ? (sx > 0.5 ? `ERP 2025 ${fmt(last.v)}` : fmt(last.v)) : `Western Downs ${fmt(last.idx, 1)}`, sx > 0.5 ? g.x(2025) - 12 : g.x(2025) + 8, yv(last) - (sx > 0.5 ? 14 : 0), { align: sx > 0.5 ? 'right' : 'left', weight: 700, color: colors.forest, alpha: ev * (sx > 0.5 ? ta(sx) : ta(1 - sx)) })
        text(`Queensland ${fmt(qlast.idx, 1)}`, g.x(2025) + 8, g.yIdx(qlast.idx), { weight: 700, color: colors.slate, alpha: ev * u * seg(qp, 0.9, 1) })
      }

      // Jobs: cloud → clusters → ranked dots
      const jv = w(S.workers) + w(S.clusters) + w(S.bars)
      title(c.jobUnit, w(S.workers) + w(S.clusters)) // the bars scene has its own title in the same place
      text(`${fmt(E)} ${c.dots} ≈ ${fmt(jobs)} ${c.jobs}`, box.x, box.y - 8, { color: colors.muted, alpha: ta(jv) })
      text(c.resetJobs, box.x + box.w / 2, box.y + box.h * 0.97, { align: 'center', color: colors.muted, alpha: w(S.workers) })
      if (w(S.clusters) > 0.01) {
        const cols = W < 1000 ? 4 : 5, rows = Math.ceil(inds.length / cols), cw = box.w / cols, chh = box.h / rows
        inds.forEach((ind, n) => text(`${tr.story.ind[ind.id as keyof typeof tr.story.ind]} ${fmt(ind.workplace)}`, box.x + (n % cols + 0.5) * cw, box.y + (Math.floor(n / cols) + 0.88) * chh, { align: 'center', size: fs() - 2, weight: ind.id === 'A' ? 700 : 500, alpha: w(S.clusters) }))
      }

      // Bars: ranked counts → shares vs Queensland → location quotient (log scale, reordered)
      const sv = w(S.bars) + w(S.shares) + w(S.lq)
      if (sv > 0.01) {
        const g = rowsGeom(), u = i === S.shares ? t : i >= S.lq ? 1 : 0, rectA = i === S.bars ? t : i >= S.shares ? 1 : 0
        const lqOrder = [...inds].sort((a, b) => b.workplaceLQ - a.workplaceLQ).map(s => s.id)
        const xl = (v: number) => g.x0 + g.barW * (Math.log2(clamp(v, 0.125, 8)) + 3) / 6
        const qTick = i === S.shares ? seg(f, 0.05, 0.4) : i > S.shares ? 1 : 0
        title(c.barTitle, Math.min(sv, 1 - rectA)); title(c.shareTitle, Math.min(sv, rectA, 1 - u)); title(c.lqTitle, Math.min(sv, u))
        inds.forEach((ind, n) => {
          const y = lerp(g.rowY(n), g.rowY(lqOrder.indexOf(ind.id)), ease.inOut(u)) + g.s * 1.5, col = `rgb(${industryColor(ind.id).join(',')})`
          const len = (jobDots[n] / 3) * g.s, xs = lerp(g.x0, Math.min(xl(1), xl(ind.workplaceLQ)), u), xe = lerp(g.x0 + len, Math.max(xl(1), xl(ind.workplaceLQ)), u)
          rect(xs, y - g.s * lerp(1.35, 0.35, u), xe - xs, g.s * lerp(2.7, 0.7, u), col, sv * rectA)
          if (u > 0.01) { ctx.globalAlpha = sv * u; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(xl(ind.workplaceLQ), y, Math.max(3, g.s * 0.9), 0, 6.28); ctx.fill(); ctx.globalAlpha = 1 }
          const qx = g.x0 + (qShare[ind.id] * jobs / JOB_UNIT / 3) * g.s
          line([[qx, y - g.s * 1.6], [qx, y + g.s * 1.6]], colors.charcoal, 2, sv * qTick * (1 - u))
          text(tr.story.ind[ind.id as keyof typeof tr.story.ind], g.x0 - 10, y, { align: 'right', size: fs() - 1, weight: ['A', 'B', 'D'].includes(ind.id) ? 700 : 500, alpha: sv })
          const share = `${fmt((100 * ind.workplace) / jobs, 1)}%`, val = u > 0.5 ? `${fmt(ind.workplaceLQ, 2)}×` : rectA > 0.5 ? share : fmt(ind.workplace)
          // A share label that the Queensland tick would cross moves past it while the bars morph into shares.
          const end = lerp(g.x0 + len, Math.max(xl(1), xl(ind.workplaceLQ)), u), hit = qx > g.x0 + len - 2 && qx < g.x0 + len + fs() * 3.5
          text(val, end + (hit ? (qx + 2 - (g.x0 + len)) * rectA * (1 - u) : 0) + 8, y, { size: fs() - 1, color: colors.muted, alpha: sv })
        })
        text(c.qldTick, g.x0, box.y + box.h * 0.99, { size: fs() - 1, color: colors.muted, alpha: sv * qTick * (1 - u) })
        line([[xl(1), box.y + box.h * 0.04], [xl(1), box.y + box.h * 0.97]], colors.charcoal, 1.2, sv * u, [4, 4])
        text('LQ = 1', xl(1), box.y + box.h * 0.02, { align: 'center', weight: 700, alpha: sv * u })
        text(`← ${c.less}`, xl(1) - 10, box.y + box.h * 0.995, { align: 'right', size: fs() - 1, color: colors.muted, alpha: sv * u })
        text(`${c.more} →`, xl(1) + 10, box.y + box.h * 0.995, { size: fs() - 1, color: colors.muted, alpha: sv * u })
      }

      // Shift-share waterfall: components appear one by one and reconcile exactly
      const wv = w(S.waterfall)
      if (wv > 0.01) {
        const sum = (k: 'state' | 'mix' | 'competitive') => wd.industries.reduce((s, x) => s + x.shiftShare[k], 0)
        const start = wd.industries.reduce((s, x) => s + x.history['2011'], 0), end = wd.industries.reduce((s, x) => s + x.history['2021'], 0)
        const comps = [[c.state, sum('state')], [c.mix, sum('mix')], [c.resid, sum('competitive')]] as const
        const lo = 12500, hi = 17000, y = (v: number) => lerp(box.y + box.h * 0.86, box.y + box.h * 0.08, (v - lo) / (hi - lo)), bw = box.w / 5
        const lp17 = lp(S.waterfall), shown = (k: number) => ease.out(seg(lp17, 0.06 + k * 0.12, 0.16 + k * 0.12))
        title(c.waterfallTitle, wv)
        text(c.axisTrunc, box.x, box.y - 8, { size: fs() - 1, color: colors.muted, alpha: ta(wv) })
        let run = start
        const bars: [string, number, number, boolean, number][] = [[c.base2011, lo, start, true, 1]]
        comps.forEach(([lab, v], k) => { bars.push([lab, run, run + v * shown(k + 1), false, shown(k + 1)]); run += v * shown(k + 1) })
        bars.push([c.end2021, lo, end, true, shown(4)])
        bars.forEach(([lab, a, bb, tot, vis], k) => {
          const x = box.x + k * bw + bw * 0.15, top = y(Math.max(a, bb)), bot = y(Math.min(a, bb)), col = tot ? colors.sand : bb >= a ? '#8FB3A2' : colors.terracotta
          rect(x, top, bw * 0.7, Math.max(1, bot - top), col, wv * (tot ? vis : 1))
          const v = tot ? fmt(bb) : `${bb - a >= 0 ? '+' : '−'}${fmt(Math.abs(Math.round((bb - a) / Math.max(vis, 1e-6))))}`
          text(v, x + bw * 0.35, top - 12, { align: 'center', weight: 700, alpha: wv * vis })
          text(lab, x + bw * 0.35, box.y + box.h * 0.92, { align: 'center', size: fs() - 2, alpha: wv * Math.max(vis, k === 0 ? 1 : 0) })
        })
        text(c.reconcile(fmt(end - start)), box.x + box.w / 2, box.y + box.h * 0.99, { align: 'center', weight: 600, color: colors.forest, alpha: wv * shown(4) })
      }

      // Regional residual by industry (diverging)
      const rv = w(S.residual)
      if (rv > 0.01) {
        const rows = [...wd.industries].sort((a, b) => a.shiftShare.competitive - b.shiftShare.competitive), m = Math.max(...rows.map(r => Math.abs(r.shiftShare.competitive)))
        const labelW = W < 1000 ? 110 : 190, x0 = box.x + labelW + (box.w - labelW) / 2, half = (box.w - labelW) / 2 - 50, rh = box.h * 0.92 / rows.length
        title(c.residualTitle, rv)
        line([[x0, box.y], [x0, box.y + box.h * 0.95]], colors.charcoal, 1, rv)
        rows.forEach((r, k) => { const v = r.shiftShare.competitive, len = (Math.abs(v) / m) * half * ease.out(seg(lp(S.residual) + 0.3, 0, 0.6)), y = box.y + k * rh + rh / 2
          rect(v < 0 ? x0 - len : x0, y - rh * 0.3, len, rh * 0.6, v < 0 ? colors.terracotta : '#8FB3A2', rv)
          text(tr.story.ind[r.id as keyof typeof tr.story.ind], box.x + labelW - 10, y, { align: 'right', size: fs() - 2, alpha: ta(rv) })
          text(Math.round(v) === 0 ? '0' : `${v >= 0 ? '+' : '−'}${fmt(Math.abs(Math.round(v)))}`, v < 0 ? x0 - len - 6 : x0 + len + 6, y, { align: v < 0 ? 'right' : 'left', size: fs() - 2, color: colors.muted, alpha: ta(rv) })
          // Residual → matrix: each industry's bar becomes its bubble, leaving from the end of the bar.
          if (i === S.residual && t > 0) {
            const mm = matrixById[r.id], mg = matrixGeom(), e = ease.inOut(t), col = CAT[mm.category]
            const bx = lerp(v < 0 ? x0 - len : x0 + len, mg.x(mm.lq), e), by = lerp(y, mg.y(0), e), br = lerp(rh * 0.3, mg.r(mm.employment), e)
            ctx.globalAlpha = 0.78 * Math.min(1, t * 4); ctx.fillStyle = `rgb(${col.join(',')})`; ctx.beginPath(); ctx.arc(bx, by, Math.max(0.5, br), 0, 6.28); ctx.fill(); ctx.globalAlpha = 1
          } })
      }

      // Investment: bubbles by status → by locality (no map positions: none are published)
      const iv = w(S.status) + w(S.locality)
      if (iv > 0.01) {
        const u = i === S.status ? t : i >= S.locality ? 1 : 0, projects = data.projects, maxV = Math.max(...projects.map(p => p.valueMillionAUD as number))
        const statuses = tr.statusOrder, places = [...new Set(projects.map(p => p.location as string))]
        const R = Math.min(box.w / 4.6, box.h / 3.2) * 0.5
        const col = (n: number, total: number) => box.x + ((n + 0.5) / total) * box.w
        title2(c.statusTitle, c.placeTitle, u, iv)
        statuses.forEach((s, n) => text(`${statusStyle[s].glyph} ${tr.status[s]}`, col(n, statuses.length), box.y + 6, { align: 'center', weight: 700, size: fs() - 1, color: statusStyle[s].color, alpha: iv * (1 - u) }))
        places.forEach((p, n) => text(p, col(n, places.length), box.y + 6, { align: 'center', weight: 700, size: fs(), alpha: iv * u }))
        const stack: Record<string, number> = {}
        const pos1 = (p: typeof projects[number]) => { const n = statuses.indexOf(p.status), k = (stack['s' + n] = (stack['s' + n] ?? -1) + 1); return [col(n, statuses.length), box.y + box.h * (0.3 + k * 0.38)] }
        const pos2 = (p: typeof projects[number]) => { const n = places.indexOf(p.location), k = (stack['p' + n] = (stack['p' + n] ?? -1) + 1); return [col(n, places.length), box.y + box.h * (0.3 + k * 0.38)] }
        projects.forEach((p, k) => {
          const vis = ease.out(seg(pos - S.status, -0.35 + k * motion.stagger, -0.1 + k * motion.stagger))
          const [x1, y1] = pos1(p), [x2, y2] = pos2(p), x = lerp(x1, x2, ease.inOut(u)), y = lerp(y1, y2, ease.inOut(u)), r = R * Math.sqrt((p.valueMillionAUD as number) / maxV) * vis
          ctx.globalAlpha = iv * 0.9; ctx.fillStyle = statusStyle[p.status].color; ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, 6.28); ctx.fill(); ctx.globalAlpha = 1
          text(`A$${fmt(p.valueMillionAUD)}m`, x, y, { align: 'center', weight: 700, color: '#fff', size: fs() - 1, alpha: iv * vis * (r > 22 ? 1 : 0) })
          text(p.name, x, y + Math.max(r, 12) + 12, { align: 'center', size: fs() - 2, weight: 600, alpha: iv * vis })
          text(u > 0.5 ? tr.status[p.status] : p.location, x, y + Math.max(r, 12) + 27, { align: 'center', size: fs() - 2, color: colors.muted, alpha: iv * vis })
        })
        text(c.notSummed, box.x + box.w / 2, box.y + box.h * 0.99, { align: 'center', size: fs() - 1, color: colors.muted, alpha: iv })
      }

      // Regional Industry Opportunity Matrix: LQ axis → bubbles rise to the growth gap → quadrants.
      const mv = w(S.matrixLq) + w(S.matrix) + w(S.quadrants)
      if (mv > 0.01) {
        const g = matrixGeom(), rise = i === S.matrixLq ? ease.inOut(t) : i >= S.matrix ? 1 : 0
        const quad = i === S.matrix ? t : i >= S.quadrants ? 1 : 0, cy = g.y(0)
        title2(c.matrixLqTitle, c.matrixTitle, rise, mv)
        text(c.matrixUniverse, box.x, box.y - 8, { size: fs() - 1, color: colors.muted, alpha: ta(mv), max: W - box.x - 8 })
        // Axes: LQ (log) always; growth gap axis appears as bubbles rise.
        line([[g.x0, cy], [g.x1, cy]], colors.charcoal, 1, mv * (1 - rise) + mv * rise * 0.35)
        for (const v of [0.25, 0.5, 1, 2, 4, 8]) text(`${fmt(v, v < 1 ? 2 : 0)}`, g.x(v), g.y1 + 14, { align: 'center', size: fs() - 2, color: colors.muted, alpha: mv })
        text(c.lqAxis, (g.x0 + g.x1) / 2, g.y1 + 32, { align: 'center', size: fs() - 1, color: colors.muted, alpha: mv })
        for (const v of [-40, -20, 0, 20]) { text(`${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v))}`, g.x0 - 8, g.y(v), { align: 'right', size: fs() - 2, color: colors.muted, alpha: mv * rise }); if (v) line([[g.x0, g.y(v)], [g.x1, g.y(v)]], colors.grid, 1, mv * rise * 0.6) }
        text(c.gapAxis, g.x0 - 8, g.y0 - 16, { align: 'left', size: fs() - 1, color: colors.muted, alpha: mv * rise })
        // Quadrant boundaries and labels.
        line([[g.x(1), g.y0], [g.x(1), g.y1]], colors.charcoal, 1.2, mv * quad, [4, 4])
        line([[g.x0, cy], [g.x1, cy]], colors.charcoal, 1.2, mv * quad, [4, 4])
        const ql = ta(quad) * mv, qd = W < 1000 ? c.quadShort : c.quad
        text(qd.sg, g.x1 - 4, g.y0 + 8, { align: 'right', size: fs() - 1, weight: 700, color: colors.forest, alpha: ql })
        text(qd.sl, g.x1 - 4, g.y1 - 10, { align: 'right', size: fs() - 1, weight: 700, color: colors.forest, alpha: ql })
        text(qd.ug, g.x0 + 4, g.y0 + 8, { size: fs() - 1, weight: 700, color: colors.forest, alpha: ql })
        text(qd.ul, g.x0 + 4, g.y1 - 10, { size: fs() - 1, weight: 700, color: colors.forest, alpha: ql })
        matrix.forEach(m => {
          if (i === S.residual) return // bubbles are still travelling from the residual bars (drawn above)
          const vis = 1, x = g.x(m.lq), y = lerp(cy, g.y(m.relGrowth), rise), r = g.r(m.employment) * vis
          const col = CAT[m.category]
          ctx.globalAlpha = mv * 0.78; ctx.fillStyle = `rgb(${col.join(',')})`; ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, 6.28); ctx.fill()
          if (m.small) { ctx.globalAlpha = mv * quad; ctx.strokeStyle = colors.charcoal; ctx.lineWidth = 1; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.arc(x, y, r + 3, 0, 6.28); ctx.stroke(); ctx.setLineDash([]) }
          ctx.globalAlpha = 1
          const lab = labels[m.id]
          if (lab) text(tr.story.ind[m.id as keyof typeof tr.story.ind], lab.left ? x - r - 4 : x + r + 4, y, { align: lab.left ? 'right' : 'left', size: fs() - 2, weight: 600, alpha: mv * vis * (rise > 0.5 ? ta(rise) : m.lq >= 1.5 ? ta(1 - rise) : 0) * (lab.show ? 1 : 0) })
        })
        // Category legend and the small-sample key.
        const keys = ['primary', 'industrial', 'population', 'business'] as const, lw = box.w / (W < 1000 ? 2 : 4)
        keys.forEach((k, n) => { const lx = box.x + (n % (W < 1000 ? 2 : 4)) * lw, ly = W < 1000 ? box.y + box.h - 14 + (n > 1 ? 16 : 0) : box.y + box.h + 6
          ctx.globalAlpha = mv; ctx.fillStyle = `rgb(${CAT[k].join(',')})`; ctx.beginPath(); ctx.arc(lx + 5, ly, 5, 0, 6.28); ctx.fill(); ctx.globalAlpha = 1
          text(c.cat[k], lx + 14, ly, { size: fs() - 2, alpha: mv }) })
        text(c.smallNote(fmt(dev.matrix.smallThreshold)), g.x1, W < 1000 ? g.y1 + 48 : g.y0 - 16, { align: 'right', size: fs() - 2, color: colors.muted, alpha: mv * quad })
      }

      // Outlook: QGSO 2025-edition projections (low–high band, medium line) drawn on the stretched population chart.
      const ov = w(S.outlook)
      if (ov > 0.01) {
        // Same interpolated geometry as the population line, so band and line stay joined while the axes stretch.
        // Index → absolute first, then the axes stretch; the band only grows once the line is back in persons.
        const sx = i === S.index ? seg(t, 0.5, 1) : 1, g = lineGeom(sx), pr = dev.projections.LGA37310, years = Object.keys(pr.medium).map(Number)
        const draw2 = ease.out(seg(lp(S.outlook) + 0.35, 0.05, 0.6)) * seg(sx, 0.6, 1)
        text(c.outlookNote, box.x, box.y - 8, { size: fs() - 1, color: colors.muted, alpha: ta(ov), max: W - box.x - 8 })
        // Revealed left to right by clipping, so the band grows continuously rather than year by year.
        if (draw2 > 0.001) {
          ctx.save(); ctx.beginPath(); ctx.rect(g.x(2021) - 2, 0, g.x(2021 + 25 * draw2) - g.x(2021) + 4, H); ctx.clip()
          ctx.globalAlpha = ov * 0.18; ctx.fillStyle = colors.gold; ctx.beginPath()
          years.forEach((yr, k) => (k ? ctx.lineTo(g.x(yr), g.yAbs(pr.high[yr])) : ctx.moveTo(g.x(yr), g.yAbs(pr.high[yr]))))
          ;[...years].reverse().forEach(yr => ctx.lineTo(g.x(yr), g.yAbs(pr.low[yr]))); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1
          line(years.map(yr => [g.x(yr), g.yAbs(pr.medium[yr])]), colors.goldDark, 2.2, ov, [6, 4])
          ctx.restore()
        }
        const end = seg(draw2, 0.85, 1)
        ;(['high', 'medium', 'low'] as const).forEach(k => text(`${c.series[k]} ${fmt(pr[k]['2046'])}`, g.x1 + 8, g.yAbs(pr[k]['2046']), { size: fs() - 1, weight: k === 'medium' ? 700 : 500, color: colors.goldDark, alpha: ov * end }))
      }

      // ── Council strategy scenes (data: strategy-tracker.json) ──
      /** One glyph per data status, never colour alone: filled = observable now, ring = not (yet) comparable. */
      const glyph = (x: number, y: number, r: number, status: string, a: number) => {
        if (a < 0.01) return
        const fill: Record<string, string> = { comparable: colors.forest, proxy: colors.gold, awaiting: colors.slate }
        const ring: Record<string, string> = { 'not-comparable': colors.terracotta, unavailable: colors.muted, council: colors.goldDark }
        ctx.globalAlpha = a; ctx.beginPath()
        if (status === 'qualitative') { ctx.strokeStyle = colors.muted; ctx.lineWidth = 1.5; ctx.strokeRect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6) }
        else if (fill[status]) { ctx.fillStyle = fill[status]; ctx.arc(x, y, r, 0, 6.28); ctx.fill() }
        else { ctx.strokeStyle = ring[status]; ctx.lineWidth = 2; ctx.arc(x, y, r - 1, 0, 6.28); ctx.stroke(); if (status === 'council') { ctx.beginPath(); ctx.fillStyle = ring[status]; ctx.arc(x, y, r * 0.35, 0, 6.28); ctx.fill() } }
        ctx.globalAlpha = 1
      }
      const STATUSES = ['comparable', 'proxy', 'awaiting', 'not-comparable', 'unavailable', 'council', 'qualitative']
      const statusLegend = (y: number, a: number) => {
        const cols = W < 1000 ? 2 : 4, cw = box.w / cols
        STATUSES.forEach((k, n) => { const x = box.x + (n % cols) * cw, yy = y + Math.floor(n / cols) * (fs() + 5)
          glyph(x + 5, yy, 5, k, a); text(sc.status[k], x + 15, yy, { size: fs() - 2, color: colors.muted, alpha: a }) })
      }
      const reveal = (k: number, a = 0.05, b = 0.5) => (i >= k ? ease.out(seg(lp(k) + 0.35, a, b)) : 0)

      // Location quotients: the five industries quantified by the strategy leave the LQ chart in place, then the
      // strategy's own quotients (provider and benchmark not stated) are added beside the Census-based ones.
      const lv = w(S.lqCouncil)
      if (lv > 0.01) {
        const g = rowsGeom(), xl = (v: number) => g.x0 + g.barW * (Math.log2(clamp(v, 0.125, 8)) + 3) / 6
        const lqOrder = [...inds].sort((a, b) => b.workplaceLQ - a.workplaceLQ).map(x => x.id), u = i === S.lq ? ease.inOut(t) : 1
        const rows = [...co.reconciliation.industries].sort((a, b) => b.strategyLQ - a.strategyLQ), rv = reveal(S.lqCouncil)
        title(sc.lqCouncilTitle, lv)
        line([[xl(1), box.y + box.h * 0.06], [xl(1), box.y + box.h * 0.86]], colors.charcoal, 1.2, lv, [4, 4]); text('LQ = 1', xl(1), box.y + box.h * 0.03, { align: 'center', weight: 700, alpha: lv })
        line([[xl(2), box.y + box.h * 0.06], [xl(2), box.y + box.h * 0.86]], colors.goldDark, 1.2, lv * rv, [2, 3]); text(sc.threshold, xl(2) + 6, box.y + box.h * 0.88, { size: fs() - 2, color: colors.goldDark, alpha: lv * rv })
        rows.forEach((r, k) => {
          const ind0 = wd.industries.find(x => x.id === r.id)!, y = lerp(g.rowY(lqOrder.indexOf(r.id)) + g.s * 1.5, box.y + box.h * (0.14 + k * 0.155), u)
          const xc = xl(ind0.workplaceLQ), xs = xl(r.strategyLQ), col = `rgb(${industryColor(r.id).join(',')})`
          text(tr.story.ind[r.id as keyof typeof tr.story.ind], g.x0 - 10, y, { align: 'right', size: fs() - 1, weight: 700, alpha: lv })
          line([[xc, y], [lerp(xc, xs, rv), y]], colors.grid, 3, lv)
          ctx.globalAlpha = lv; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(xc, y, Math.max(4, g.s * 0.9), 0, 6.28); ctx.fill()
          if (rv > 0.01) { const xd = lerp(xc, xs, rv), d = 6; ctx.globalAlpha = lv * rv; ctx.fillStyle = colors.goldDark; ctx.beginPath(); ctx.moveTo(xd, y - d); ctx.lineTo(xd + d, y); ctx.lineTo(xd, y + d); ctx.lineTo(xd - d, y); ctx.closePath(); ctx.fill() }
          ctx.globalAlpha = 1
          text(fmt(ind0.workplaceLQ, 2), xc, y + 15, { align: 'center', size: fs() - 2, color: colors.muted, alpha: lv * ta(u) })
          text(fmt(r.strategyLQ, 2), xs, y - 15, { align: 'center', size: fs() - 2, weight: 700, color: colors.goldDark, alpha: lv * rv })
        })
        text(sc.census, box.x, box.y + box.h * 0.95, { size: fs() - 1, color: colors.forest, alpha: lv * ta(u), max: box.w })
        text(sc.strategyMark, box.x, box.y + box.h * 0.95 + fs() + 6, { size: fs() - 1, color: colors.goldDark, alpha: lv * rv, max: box.w })
      }

      // Tourism targets: each row on its own scale (units differ); baseline bar, then the 2028 target, then what Council reports.
      const tv = w(S.visitorTargets)
      if (tv > 0.01) {
        const rows = co.tourism.targets, bw = box.w - (W < 1000 ? 70 : 110), rh = box.h * 0.92 / rows.length
        const r1 = reveal(S.visitorTargets, 0.02, 0.3), r2 = reveal(S.visitorTargets, 0.25, 0.55), r3 = reveal(S.visitorTargets, 0.5, 0.75)
        title(sc.visitorTitle, tv)
        rows.forEach((r, k) => {
          const y = box.y + rh * k + rh * 0.55, max = Math.max(r.base, r.target, r.reported ?? 0) * 1.08, x = (v: number) => box.x + (v / max) * bw
          text(lang === 'en' ? r.en : r.es, box.x, y - rh * 0.3, { size: fs() - 1, weight: 600, alpha: tv, max: box.w })
          rect(box.x, y - 5, bw, 10, colors.sand, tv * 0.7)
          rect(box.x, y - 5, (x(r.base) - box.x) * r1, 10, colors.slate, tv)
          text(fmt(r.base), box.x + 4, y + 16, { size: fs() - 2, color: colors.slate, alpha: tv * r1 })
          const xt = x(r.target); line([[xt, y - 11], [xt, y + 11]], colors.goldDark, 3, tv * r2)
          text(`${sc.target} ${fmt(r.target)}`, Math.min(xt + 6, box.x + box.w), y, { size: fs() - 2, weight: 700, color: colors.goldDark, alpha: tv * r2 })
          if (r.reported) { ctx.globalAlpha = tv * r3; ctx.fillStyle = colors.forest; ctx.beginPath(); ctx.arc(x(r.reported), y, 6, 0, 6.28); ctx.fill(); ctx.globalAlpha = 1
            text(`${sc.reported} ${fmt(r.reported)}`, x(r.reported) - 8, y + 16, { align: 'right', size: fs() - 2, weight: 700, color: colors.forest, alpha: tv * r3 }) }
          if (r.comparability) text(sc.breakNote, box.x + 70, y + 16, { size: fs() - 2, color: colors.terracotta, alpha: tv * r3 })
        })
      }

      // Regional challenges: four kinds of evidence per challenge. The causal column stays empty by design.
      const cv2 = w(S.constraints)
      if (cv2 > 0.01) {
        const ch = co.challenges, f1 = (v: unknown, d = 0) => fmt(v as number, d)
        const M: Record<string, [number, number, number, number, string]> = {
          housing: [1, 1, 1, 0, `RTA A$${f1(ch.rent)}/wk (${ch.rentQ}) · A$${f1(ch.approvalsLatest, 1)}m`], workforce: [1, 1, 0, 0, lang === 'en' ? `${f1(ch.jobs)} jobs · ${f1(ch.employed)} employed residents (2021)` : `${f1(ch.jobs)} empleos · ${f1(ch.employed)} residentes ocupados (2021)`],
          tertiary: [1, 1, 1, 0, `${f1(ch.postschool, 1)}% · Qld ${f1(ch.postschoolQ, 1)}%`], childcare: [1, 0, 0, 0, ''], health: [1, 1, 1, 0, `LQ ${f1(ch.healthLQ, 2)} (2021)`],
          climate: [1, 0, 0, 0, ''], infrastructure: [1, 0, 0, 0, ''], transition: [1, 1, 1, 0, `HHI ${f1(ch.hhi, 3)} · Qld ${f1(ch.hhiQ, 3)}`] }
        const labelW = W < 1000 ? Math.min(150, box.w * 0.42) : 230, cw = (box.w - labelW) / 4, rh = box.h * 0.8 / 8, y0 = box.y + box.h * 0.12
        title(sc.constraintsTitle, cv2)
        sc.cols.forEach((h, c) => text(h, box.x + labelW + cw * (c + 0.5), box.y + box.h * 0.04, { align: 'center', size: fs() - 2, weight: 700, alpha: cv2, max: cw - 4 }))
        stx.challenges.forEach(([id, name], k) => {
          const vis = cv2 * ease.out(seg(lp(S.constraints) + 0.35, 0.02 + k * 0.05, 0.12 + k * 0.05)), y = y0 + rh * (k + 0.5), m = M[id]
          if (k % 2 === 0) rect(box.x, y - rh / 2, box.w, rh, colors.sand, vis * 0.35)
          text(name, box.x + 6, W >= 1000 && m[4] ? y - 7 : y, { size: fs() - 1, weight: 600, alpha: vis, max: labelW - 10 })
          if (W >= 1000 && m[4]) text(m[4], box.x + 6, y + 9, { size: fs() - 3, color: colors.muted, alpha: vis, max: labelW - 10 })
          m.slice(0, 4).forEach((v, c) => { const x = box.x + labelW + cw * (c + 0.5)
            if (v) { ctx.globalAlpha = vis; ctx.fillStyle = c === 0 ? colors.goldDark : colors.forest; ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.28); ctx.fill(); ctx.globalAlpha = 1 }
            else line([[x - 6, y], [x + 6, y]], colors.muted, 1.5, vis) })
        })
        text(sc.causalNote, box.x + box.w / 2, box.y + box.h * 0.97, { align: 'center', size: fs() - 1, weight: 600, color: colors.terracotta, alpha: cv2 * reveal(S.constraints, 0.45, 0.6) })
      }

      // Framework: five pillars (interdependent), six principles around them, each target as a status glyph.
      const pv2 = w(S.pillars)
      if (pv2 > 0.01) {
        const cx = box.x + box.w / 2, cy = box.y + box.h * 0.44, Rr = Math.min(box.w, box.h) * (W < 1000 ? 0.27 : 0.29), rn = Math.min(box.w, box.h) * 0.085
        const g1 = reveal(S.pillars, 0.02, 0.3), g2 = reveal(S.pillars, 0.2, 0.45), g3 = reveal(S.pillars, 0.35, 0.65)
        const ang = (k: number) => -Math.PI / 2 + (k * 2 * Math.PI) / 5, pos = (k: number, r = Rr) => [cx + Math.cos(ang(k)) * r * g1, cy + Math.sin(ang(k)) * r * g1]
        title(sc.pillarsTitle, pv2)
        text(sc.pillarsNote, box.x, box.y - 8, { size: fs() - 2, color: colors.muted, alpha: ta(pv2), max: W - box.x - 8 })
        // Principles: an outer ring, labels between the pillars.
        const Rp = Math.min(box.w * 0.5, box.h * 0.42)
        ctx.globalAlpha = pv2 * g3 * 0.5; ctx.strokeStyle = colors.gold; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, Rp, 0, 6.28); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1
        co.principles.forEach((p, k) => { const a = -Math.PI / 2 + Math.PI / 6 + (k * Math.PI) / 3, x = cx + Math.cos(a) * Rp, y = cy + Math.sin(a) * Rp
          // Phones: centred labels kept inside the stage; desktop: labels sit outside the ring.
          const narrow = W < 1000, lx = narrow ? clamp(x, box.x + 44, box.x + box.w - 44) : x
          text(lang === 'en' ? p.en : p.es, lx, y, { align: narrow || Math.abs(Math.cos(a)) < 0.2 ? 'center' : Math.cos(a) > 0 ? 'left' : 'right', size: fs() - 2, weight: 600, color: colors.goldDark, alpha: pv2 * g3, max: narrow ? 88 : undefined }) })
        for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) line([pos(a), pos(b)], colors.grid, 1, pv2 * g2)
        ctx.globalAlpha = pv2; ctx.fillStyle = colors.ivory; ctx.strokeStyle = colors.gold; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, rn * 0.9 * g1, 0, 6.28); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1
        text('2028', cx, cy, { align: 'center', weight: 700, size: fs() + 2, serif: true, color: colors.goldDark, alpha: pv2 * g1 })
        co.pillars.forEach((p, k) => {
          const [x, y] = pos(k)
          ctx.globalAlpha = pv2; ctx.fillStyle = PILLAR_COL[p.id]; ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, rn * g1), 0, 6.28); ctx.fill(); ctx.globalAlpha = 1
          const parts = (lang === 'en' ? p.en : p.es).split(/ & | y /)
          parts.forEach((s2, n) => text(s2 + (n < parts.length - 1 ? (lang === 'en' ? ' &' : ' y') : ''), x, y + (n - (parts.length - 1) / 2) * (fs() + 1), { align: 'center', size: fs() - 2, weight: 700, color: '#fff', alpha: pv2 * g1, max: rn * 1.9 }))
          const items = [...co.targets.filter(x2 => x2.pillar === p.id).map(x2 => x2.status as string), ...co.qualitative.filter(x2 => x2.pillar === p.id).map(() => 'qualitative')]
          items.forEach((stt, n) => { const spread = 0.17, a = ang(k) + (n - (items.length - 1) / 2) * spread, rr = Rr + rn + 12
            glyph(cx + Math.cos(a) * rr * g1, cy + Math.sin(a) * rr * g1, 5, stt, pv2 * ease.out(seg(g3, n * 0.08, n * 0.08 + 0.4))) })
        })
        statusLegend(box.y + box.h * (W < 1000 ? 0.86 : 0.93), pv2 * g3)
      }

      // Census baselines as bullet charts: bar → Queensland → 2028 target → gap → the pending observation.
      const kv = w(S.skills)
      if (kv > 0.01) {
        const bw = box.w - 20, x = (v: number) => box.x + (v / 70) * bw
        const s1 = reveal(S.skills, 0.02, 0.22), s2 = reveal(S.skills, 0.18, 0.36), s3 = reveal(S.skills, 0.32, 0.55), s4 = reveal(S.skills, 0.5, 0.68), s5 = reveal(S.skills, 0.64, 0.82)
        title(sc.skillsTitle, kv)
        const rowsB: [string, number, number, number, string][] = [[sc.postschool, co.census.wd.postschool, co.census.qld.postschool, 50, '50%'], [sc.participation, co.census.wd.participation, co.census.qld.participation, co.census.qld.participation, lang === 'en' ? '≥ Queensland' : '≥ Queensland']]
        rowsB.forEach(([lab, base, qv, tgt, tl], k) => {
          const y = box.y + box.h * (0.2 + k * 0.42)
          text(lab, box.x, y - 34, { weight: 700, size: fs() + 1, alpha: kv })
          rect(box.x, y - 13, bw, 26, colors.sand, kv * 0.6)
          rect(box.x, y - 13, (x(base) - box.x) * s1, 26, colors.forest, kv)
          text(`2021: ${fmt(base, 1)}%`, x(base) - 6, y, { align: 'right', weight: 700, color: '#fff', size: fs() - 1, alpha: kv * seg(s1, 0.8, 1) })
          line([[x(qv), y - 20], [x(qv), y + 20]], colors.charcoal, 2, kv * s2); text(`${sc.qldMark} ${fmt(qv, 1)}%`, x(qv), y + 32, { align: 'center', size: fs() - 2, alpha: kv * s2 })
          const xt = lerp(x(base), x(tgt), s3); line([[xt, y - 24], [xt, y + 24]], colors.goldDark, 4, kv * s3)
          text(`${sc.target}: ${tl}`, xt, y - 32, { align: 'center', weight: 700, size: fs() - 1, color: colors.goldDark, alpha: kv * s3 })
          if (k === 0) { line([[x(base), y + 20], [x(base), y + 26], [x(tgt), y + 26], [x(tgt), y + 20]], colors.terracotta, 1.5, kv * s4)
            text(sc.gapLabel(fmt(tgt - base, 1)), (x(base) + x(tgt)) / 2, y + 48, { align: 'center', weight: 700, size: fs() - 1, color: colors.terracotta, alpha: kv * s4 }) }
          ctx.globalAlpha = kv * s5; ctx.strokeStyle = colors.slate; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.strokeRect(x(base) + 2, y - 11, Math.max(10, x(Math.max(tgt, qv)) - x(base) + 16), 22); ctx.setLineDash([]); ctx.globalAlpha = 1
          text(sc.pending, x(Math.max(tgt, qv)) + 26, y, { size: fs() - 2, color: colors.slate, alpha: kv * s5, max: box.x + box.w - x(Math.max(tgt, qv)) - 26 })
          for (const v of [0, 20, 40, 60]) text(`${v}%`, x(v), y + (k === 0 ? 66 : 52), { align: 'center', size: fs() - 3, color: colors.muted, alpha: kv })
        })
      }

      // Growth targets as paths: index 2021 = 100 against a +2% a year path to 2028.
      const gv = w(S.growthPaths)
      if (gv > 0.01) {
        const x0 = box.x + 40, x1 = box.x + box.w - (W < 1000 ? 70 : 150), y0 = box.y + box.h * 0.08, y1 = box.y + box.h * 0.8
        const X = (yr: number) => lerp(x0, x1, (yr - 2016) / 12), Y = (v: number) => lerp(y1, y0, (v - 85) / 35)
        const q1 = reveal(S.growthPaths, 0.02, 0.25), q2 = reveal(S.growthPaths, 0.2, 0.42), q3 = reveal(S.growthPaths, 0.38, 0.6), q4 = reveal(S.growthPaths, 0.56, 0.78)
        title(sc.growthTitle, gv)
        for (const v of [90, 100, 110, 120]) { line([[x0, Y(v)], [x1, Y(v)]], colors.grid, 1, gv); text(String(v), x0 - 8, Y(v), { align: 'right', size: fs() - 2, color: colors.muted, alpha: gv }) }
        for (const yr of [2016, 2021, 2025, 2028]) text(String(yr), X(yr), y1 + 16, { align: 'center', size: fs() - 2, color: colors.muted, alpha: gv })
        line([[X(2021), y0], [X(2021), y1]], colors.charcoal, 1, gv * 0.4, [2, 3])
        const clipTo = (prog: number, pts: number[][]) => pts.filter((_, n) => n <= Math.floor(prog * (pts.length - 1) + 1e-6))
        const pathPts = [...Array(8)].map((_, n) => [X(2021 + n), Y(100 * 1.02 ** n)])
        line(clipTo(q1, pathPts), colors.goldDark, 2.5, gv, [7, 5])
        text(`${sc.path} → ${fmt(100 * 1.02 ** 7, 1)}`, X(2028) + 6, Y(100 * 1.02 ** 7), { size: fs() - 2, weight: 700, color: colors.goldDark, alpha: gv * seg(q1, 0.9, 1), max: box.x + box.w - X(2028) - 6 })
        const erpS = TG.erp.trend!, eb = erpS.find(([yy]) => yy === '2021')![1], erpPts = erpS.map(([yy, v]) => [X(+yy), Y((100 * v) / eb)])
        line(clipTo(q2, erpPts), colors.forest, 3, gv); const el = erpS[erpS.length - 1]
        text(`${sc.erp} ${fmt((100 * el[1]) / eb, 1)}`, X(+el[0]) + 6, Y((100 * el[1]) / eb) + 10, { size: fs() - 2, weight: 700, color: colors.forest, alpha: gv * seg(q2, 0.9, 1), max: box.x + box.w - X(+el[0]) - 6 })
        const rel = TG.business.releases!, b0 = rel['2022']['2021']
        Object.entries(rel).forEach(([, ser]) => { const pts = Object.entries(ser).map(([yy, v]) => [X(+yy), Y((100 * v) / b0)])
          line(clipTo(q3, pts), colors.terracotta, 1.8, gv); clipTo(q3, pts).forEach(([px, py]) => { ctx.globalAlpha = gv; ctx.fillStyle = colors.terracotta; ctx.beginPath(); ctx.arc(px, py, 3, 0, 6.28); ctx.fill(); ctx.globalAlpha = 1 }) })
        const bl = rel['2025']['2025']; text(`${sc.biz} ${fmt((100 * bl) / b0, 1)}`, X(2025) + 6, Y((100 * bl) / b0) - 10, { size: fs() - 2, weight: 700, color: colors.terracotta, alpha: gv * seg(q3, 0.9, 1), max: box.x + box.w - X(2025) - 6 })
        const ss = TG.labourforce.proxy!.series, sb = ss.find(([yy]) => yy === '2021')![1], salmPts = ss.map(([yy, v]) => [X(+yy), Y((100 * v) / sb)])
        line(clipTo(q4, salmPts), colors.slate, 2, gv, [2, 2]); const sl = ss[ss.length - 1]
        text(`${sc.salm} ${fmt((100 * sl[1]) / sb, 1)}`, X(+sl[0]) + 6, Y((100 * sl[1]) / sb), { size: fs() - 2, weight: 700, color: colors.slate, alpha: gv * seg(q4, 0.9, 1), max: box.x + box.w - X(+sl[0]) - 6 })
      }

      // Residential approvals: columns by financial year, the 2021–22 baseline and the A$40m target.
      const av = w(S.approvals)
      if (av > 0.01) {
        const fy = Object.entries(co.approvals), cw = box.w / fy.length, Y = (v: number) => lerp(box.y + box.h * 0.84, box.y + box.h * 0.08, v / 50)
        title(sc.approvalsTitle, av)
        text(sc.nominal, box.x, box.y - 8, { size: fs() - 2, color: colors.muted, alpha: ta(av), max: W - box.x - 8 })
        fy.forEach(([k, v], n) => {
          const grow = reveal(S.approvals, 0.02 + n * 0.035, 0.18 + n * 0.035)
          const col = k === '2021–22' ? colors.terracotta : n >= fy.length - 2 ? colors.forest : '#9AA59F', x = box.x + n * cw + cw * 0.18
          rect(x, Y(v * grow), cw * 0.64, Y(0) - Y(v * grow), col, av)
          text(fmt(v, 1), x + cw * 0.32, Y(v * grow) - 10, { align: 'center', size: fs() - 2, weight: 700, alpha: av * grow })
          text(W < 1000 ? k.slice(2) : k, x + cw * 0.32, Y(0) + 14, { align: 'center', size: fs() - 2, color: colors.muted, alpha: av })
        })
        const tl = reveal(S.approvals, 0.35, 0.55)
        line([[box.x, Y(40)], [box.x + box.w, Y(40)]], colors.goldDark, 2, av * tl, [7, 5]); text(sc.targetLine, box.x + 4, Y(40) + 12, { size: fs() - 1, weight: 700, color: colors.goldDark, alpha: av * tl })
        line([[box.x, Y(42.2)], [box.x + box.w, Y(42.2)]], colors.muted, 1, av * tl, [1, 3]); text(sc.avgLine, box.x + 4, Y(42.2) - 10, { size: fs() - 3, color: colors.muted, alpha: av * tl, max: box.w * 0.6 })
      }

      // Scorecard: every target and qualitative aim by pillar, with its data status. No composite score.
      const scv = w(S.scorecard)
      if (scv > 0.01) {
        const lines: { kind: 'h' | 'r'; label: string; status?: string; col?: string }[] = []
        co.pillars.forEach(p => { lines.push({ kind: 'h', label: lang === 'en' ? p.en : p.es, col: PILLAR_COL[p.id] })
          co.targets.filter(x => x.pillar === p.id).forEach(x => lines.push({ kind: 'r', label: lang === 'en' ? x.en : x.es, status: x.status }))
          co.qualitative.filter(x => x.pillar === p.id).forEach(x => lines.push({ kind: 'r', label: (lang === 'en' ? x.en : x.es).split(':')[0], status: 'qualitative' })) })
        const rh = Math.min(26, box.h * 0.84 / lines.length), labelMax = box.w * (W < 1000 ? 0.62 : 0.66)
        title(sc.scoreTitle, scv)
        lines.forEach((ln, n) => { const y = box.y + rh * (n + 0.5), vis = scv * ease.out(seg(lp(S.scorecard) + 0.35, 0.01 + n * 0.012, 0.1 + n * 0.012))
          if (ln.kind === 'h') { rect(box.x, y + rh * 0.45, box.w, 1, ln.col!, vis * 0.6); text(ln.label, box.x, y, { size: fs() - 1, weight: 700, color: ln.col, alpha: vis }); return }
          glyph(box.x + 10, y, Math.min(5, rh * 0.28), ln.status!, vis)
          text(ln.label, box.x + 24, y, { size: fs() - 2, alpha: vis, max: labelMax })
          text(sc.status[ln.status!], box.x + box.w, y, { align: 'right', size: fs() - 2, color: colors.muted, alpha: vis, max: box.w - labelMax - 30 }) })
      }
    }

    // Adaptive quality: if drawing averages more than ~9 ms over 30 visible frames, fall back to 1x pixel ratio.
    const measured = (pos: number) => {
      const t0 = performance.now(); draw(pos); const dt = performance.now() - t0
      if (dt > 0.3 && quality === 1 && Math.min(2, devicePixelRatio || 1) > 1) { slow += dt; if (++frames === 30) { if (slow / 30 > 9) { quality = 0.5; idle(() => { sizeCanvas(); draw(story.current.pos) }) } frames = 0; slow = 0 } }
    }
    const listener = (pos: number) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => measured(pos)) }
    // Expensive one-off work (backing-store reallocation, glyph rasterisation) runs between frames, never inside one.
    const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 400 }) : setTimeout(fn, 1))
    // Glyph warm-up: draw every chart scene once with near-invisible text, one scene per idle period, so the first
    // visible frame of each scene never pays for rasterising new glyphs. Only while the canvas is hidden (map scenes).
    const warmScenes = (queue = STEPS.map((st, k) => (st.stage === 'chart' ? k : -1)).filter(k => k >= 0)) => {
      const k = queue.shift(); if (k === undefined || story.current.pos >= S.reset - 0.5) { lastPos = -1; draw(story.current.pos); return }
      ghost = 1; lastPos = -1; try { draw(k + 0.3) } finally { ghost = 0; lastPos = -1 }; draw(story.current.pos)
      idle(() => warmScenes(queue))
    }
    const warmFonts = () => { ctx.save(); ctx.globalAlpha = 0; for (const wt of [500, 600, 700]) for (const sz of [fs() - 2.5, fs() - 2, fs() - 1, fs(), fs() + 1]) { ctx.font = `${wt} ${sz}px 'Inter Variable', system-ui, sans-serif`; ctx.fillText('Agriculture 0123456789 ·%×A$', 0, 0) } ctx.restore(); lastFont = '' }
    const onResize = () => { resize(); listener(story.current.pos) }
    resize(); document.fonts?.ready.then(() => idle(() => { warmFonts(); idle(() => warmScenes()) })); const listeners = story.current.listeners; listeners.add(listener); addEventListener('resize', onResize); listener(story.current.pos)
    document.fonts?.ready.then(() => listener(story.current.pos))
    return () => { listeners.delete(listener); removeEventListener('resize', onResize); cancelAnimationFrame(raf) }
  }, [data, lang, story, bridge])
  return <canvas className="stage-canvas" ref={canvas} aria-hidden="true" />
}
