// Visual review captures: node e2e/capture.mjs <baseUrl> <outDir> [widths comma-separated]
import { chromium } from '@playwright/test'
const [base, out, ws = '375,1440'] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome' })
for (const w of ws.split(',').map(Number)) {
  const p = await b.newPage({ viewport: { width: w, height: w < 700 ? 812 : w < 1100 ? 1024 : 900 } })
  const errs = []; p.on('pageerror', e => console.log('PAGEERROR', e.message, (e.stack||'').split('\n').slice(0,5).join(' | '))); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  await p.goto(base, { waitUntil: 'networkidle' }); await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' }); await p.waitForTimeout(2600)
  await p.screenshot({ path: `${out}/${w}-00-hero.png` })
  const steps = await p.$$('.atlas-step')
  for (const [i, s] of steps.entries()) { await s.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(3000); await p.screenshot({ path: `${out}/${w}-atlas-${i}.png` }) }
  for (const id of ['findings', 'demography', 'economy', 'specialisation', 'change', 'investment', 'challenges', 'opportunities', 'observatory', 'methodology']) {
    await p.evaluate(id => { const el = document.getElementById(id); el.scrollIntoView(); el.querySelectorAll('.reveal').forEach(r => r.classList.add('in')) }, id); await p.waitForTimeout(900)
    await p.screenshot({ path: `${out}/${w}-${id}.png`, fullPage: false })
  }
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  console.log(w, 'overflow', overflow, 'errors', errs.slice(0, 5))
  await p.close()
}
await b.close()
