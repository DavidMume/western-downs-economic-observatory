// Scroll-fluidity profiler: node e2e/perf-profile.mjs <url> <label> [traceDir]
// Scrolls the whole story at a steady reading speed (wheel events, like a person) and records, per device profile:
// rAF frame intervals, long tasks, layout shifts, React commits (via the DevTools hook) and Chrome layout/style counters.
import { chromium, devices } from '@playwright/test'
import { writeFileSync } from 'node:fs'
const [base, label = 'run', traceDir] = process.argv.slice(2)
const profiles = [
  { name: 'desktop', ctx: { viewport: { width: 1440, height: 900 } }, cpu: 1 },
  { name: 'iphone-cpu4x', ctx: { ...devices['iPhone 13'], defaultBrowserType: undefined }, cpu: 4 },
]
const b = await chromium.launch({ channel: 'chrome' })
const out = {}
for (const prof of profiles) {
  const { defaultBrowserType, ...ctxOpts } = prof.ctx
  const ctx = await b.newContext(ctxOpts), p = await ctx.newPage(), cdp = await ctx.newCDPSession(p)
  await p.addInitScript(() => {
    window.__perf = { frames: [], longtasks: [], cls: 0, commits: 0 }
    // React calls this hook on every commit, also in production builds.
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, renderers: new Map(), inject() { return 1 }, onCommitFiberRoot() { window.__perf.commits++ }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {} }
    new PerformanceObserver(l => l.getEntries().forEach(e => window.__perf.longtasks.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: true })
    new PerformanceObserver(l => l.getEntries().forEach(e => { if (!e.hadRecentInput) window.__perf.cls += e.value })).observe({ type: 'layout-shift', buffered: true })
  })
  await cdp.send('Performance.enable')
  await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  await p.mouse.move(prof.ctx.viewport.width / 2, prof.ctx.viewport.height / 2); await p.mouse.wheel(0, 10); await p.waitForTimeout(2500) // first interaction loads the map
  if (prof.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu })
  const m0 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]))
  const commits0 = await p.evaluate(() => window.__perf.commits), lt0 = await p.evaluate(() => window.__perf.longtasks.length)
  await p.evaluate(() => { const f = window.__perf.frames; let last = performance.now(); window.__run = true; const tick = t => { f.push(t - last); last = t; if (window.__run) requestAnimationFrame(tick) }; requestAnimationFrame(tick) })
  if (traceDir) await b.startTracing(p, { path: `${traceDir}/${label}-${prof.name}.json`, screenshots: false, categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline.frame'] })
  const end = await p.evaluate(() => { const s = document.querySelectorAll('[data-step]'); const l = s[s.length - 1]; return l.getBoundingClientRect().top + scrollY + l.offsetHeight - innerHeight })
  const t0 = Date.now()
  // ~900 px per second, the pace of a reader moving through cards; then a fast reverse fling.
  while (await p.evaluate(() => scrollY) < end) { await p.mouse.wheel(0, 45); await p.waitForTimeout(50) }
  for (let k = 0; k < 25; k++) { await p.mouse.wheel(0, -900); await p.waitForTimeout(30) }
  await p.waitForTimeout(800)
  const secs = (Date.now() - t0) / 1000
  if (traceDir) await b.stopTracing()
  const r = await p.evaluate(() => { window.__run = false; return window.__perf })
  const m1 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]))
  const f = r.frames.slice(5).sort((a, c) => a - c), q = x => f[Math.min(f.length - 1, Math.floor(f.length * x))]
  out[prof.name] = {
    seconds: +secs.toFixed(1), frames: f.length, fps: +(f.length / secs).toFixed(1),
    frameP50ms: +q(0.5).toFixed(1), frameP95ms: +q(0.95).toFixed(1), frameP99ms: +q(0.99).toFixed(1),
    over16_7pct: +(100 * f.filter(x => x > 17.5).length / f.length).toFixed(1), over33pct: +(100 * f.filter(x => x > 34).length / f.length).toFixed(1),
    longTasksDuringScroll: r.longtasks.length - lt0, longestTaskMs: Math.max(0, ...r.longtasks.slice(lt0)), cls: +r.cls.toFixed(3),
    reactCommitsDuringScroll: r.commits - commits0,
    layoutsDuringScroll: m1.LayoutCount - m0.LayoutCount, styleRecalcsDuringScroll: m1.RecalcStyleCount - m0.RecalcStyleCount,
    scriptMs: Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000), layoutMs: Math.round((m1.LayoutDuration - m0.LayoutDuration) * 1000), styleMs: Math.round((m1.RecalcStyleDuration - m0.RecalcStyleDuration) * 1000),
    jsHeapMB: +(m1.JSHeapUsedSize / 1048576).toFixed(1),
  }
  await ctx.close()
}
console.log(JSON.stringify(out, null, 1))
writeFileSync(`docs/perf-${label}.json`, JSON.stringify({ url: base, at: new Date().toISOString(), note: 'Lab measurement: Playwright + Chrome, wheel scrolling ~900 px/s then fast reverse; iPhone profile = iPhone 13 viewport/DPR with 4x CPU throttling.', ...out }, null, 1))
await b.close()
