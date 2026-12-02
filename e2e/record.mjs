// Records a continuous scroll through the story: node e2e/record.mjs <url> <outDir>
import { chromium } from '@playwright/test'
const [base, out] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome' })
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: out, size: { width: 1280, height: 720 } } })
const p = await ctx.newPage()
await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(1800)
await p.mouse.move(900, 400); await p.mouse.wheel(0, 40); await p.waitForTimeout(1500)
const end = await p.evaluate(() => { const s = document.querySelectorAll('[data-step]'); const l = s[s.length - 1]; return l.getBoundingClientRect().top + scrollY + l.offsetHeight })
while (await p.evaluate(() => scrollY) < end - 700) { await p.mouse.wheel(0, 34); await p.waitForTimeout(55) }
await p.waitForTimeout(1200)
for (let k = 0; k < 40; k++) { await p.mouse.wheel(0, -220); await p.waitForTimeout(40) } // quick reverse scroll
await p.waitForTimeout(1500)
await ctx.close(); await b.close()
