// Captures every story step at its midpoint (and optionally mid-transition): node e2e/story-capture.mjs <url> <dir> <width> [transitions]
import { chromium } from '@playwright/test'
const [base, out, width = '1440', trans] = process.argv.slice(2)
const w = Number(width), b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: w, height: w < 700 ? 844 : w < 1100 ? 1024 : 900 } })
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/openfreemap/.test(m.text()) && errs.push(m.text()))
await p.goto(base, { waitUntil: 'networkidle' }); await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' }); await p.waitForTimeout(2500)
const n = await p.locator('[data-step]').count()
const at = async (k, frac) => p.evaluate(([k, frac]) => { const el = document.querySelectorAll('[data-step]')[k]; const top = el.getBoundingClientRect().top + scrollY; scrollTo(0, top + el.offsetHeight * frac - innerHeight * 0.6) }, [k, frac])
for (let k = 0; k < n; k++) {
  await at(k, k === 0 ? 0 : (w < 1000 ? 0.18 : 0.35)); await p.waitForTimeout(k < 8 ? 1600 : 1000)
  await p.screenshot({ path: `${out}/${w}-step-${String(k).padStart(2, '0')}.png` })
  if (trans) { await at(k, 0.8); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${w}-step-${String(k).padStart(2, '0')}-t.png` }) }
}
console.log(w, 'steps', n, 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'errors', errs.slice(0, 5))
await Promise.race([b.close(), new Promise(r => setTimeout(r, 3000))]); process.exit(0) // Chrome can hang closing a WebGL page
