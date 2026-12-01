// Renders public/og.jpg (1200×630) from the real hero, and public/apple-touch-icon.png from the favicon.
import { chromium } from '@playwright/test'
const base = process.argv[2] ?? 'http://127.0.0.1:4190/'
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await p.goto(base, { waitUntil: 'networkidle' })
await p.addStyleTag({ content: `.site-header,.scroll-cue,.hero-actions,.byline span{display:none!important}
  .hero{min-height:630px!important;height:630px;padding:56px 64px!important;grid-template-columns:1.1fr .9fr!important}
  .hero h1{font-size:104px!important}.hero h1 em{font-size:44px!important}.hero-dek{font-size:21px!important;max-width:520px}
  .hero-figure figcaption{font-size:13px} *{animation:none!important}` })
await p.waitForTimeout(1500)
await p.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 88 })
const i = await b.newPage({ viewport: { width: 180, height: 180 } })
await i.setContent(`<body style="margin:0"><img src="${base}favicon.svg" width="180" height="180"></body>`); await i.waitForLoadState('networkidle')
await i.screenshot({ path: 'public/apple-touch-icon.png' })
await b.close()
