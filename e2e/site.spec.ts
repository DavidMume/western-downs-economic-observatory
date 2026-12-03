import { test, expect, type Page } from '@playwright/test'
const shots = process.env.SCREENSHOTS
// Basemap tiles come from a third-party CDN; their transient failures are not page errors.
const errors = (page: Page) => { const list: string[] = []; page.on('console', m => { if (m.type() === 'error' && !/openfreemap/.test(m.text())) list.push(m.text()) }); page.on('pageerror', e => list.push(e.message)); return list }
const noSmooth = (page: Page) => page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' })

// Positions the story so a given step sits at its own scroll anchor (fraction of the step), as a reader would.
const toStep = async (page: Page, k: number, frac = 0.3) => { await page.locator('[data-step]').nth(23).waitFor({ state: 'attached' }); return page.evaluate(([k, frac]) => { const el = document.querySelectorAll('[data-step]')[k] as HTMLElement; const a = innerWidth < 1000 ? 0.9 : 0.6; scrollTo(0, el.getBoundingClientRect().top + scrollY + el.offsetHeight * frac - innerHeight * a) }, [k, frac]) }
const opacity = (page: Page, sel: string) => page.locator(sel).evaluate(e => Number(getComputedStyle(e).opacity))
const STEP = { dots: 5, landuse: 6, seifa: 9, reset: 10, outlook: 15, lq: 20, lqCouncil: 21, matrixLq: 24, matrix: 25, quadrants: 26, status: 27, visitor: 29, visitorTargets: 30, pillars: 32, approvals: 35, scorecard: 36 }

test('narrative loads with verified headline figures and no errors', async ({ page }) => {
  const errs = errors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Western Downs')
  await expect(page.getByText('Anatomy of a Regional Economy').first()).toBeVisible()
  await expect(page.getByText('33,843').first()).toBeAttached()
  await expect(page.getByText('35,452').first()).toBeAttached()
  await expect(page.getByText('This is an independent research and portfolio project.')).toBeAttached()
  await expect(page.locator('[data-step]')).toHaveCount(37)
  await page.mouse.wheel(0, 300) // the map loads on first interaction
  await expect(page.locator('.story-stage .maplibregl-canvas')).toBeVisible({ timeout: 20_000 })
  if (shots) { await page.waitForTimeout(1500); await page.screenshot({ path: `${shots}/desktop-en.png` }) }
  expect(errs).toEqual([])
})

test('scrolling forward transforms map into charts, and scrolling back restores the map', async ({ page }) => {
  const errs = errors(page)
  await page.goto('/'); await noSmooth(page); await page.mouse.wheel(0, 300)
  await expect(page.locator('.story-stage .maplibregl-canvas')).toBeVisible({ timeout: 20_000 })
  await toStep(page, STEP.landuse)
  await expect(page.locator('.map-legend.is-on')).toContainText('Primary production · 9,681')
  await toStep(page, STEP.lq)
  await expect.poll(() => opacity(page, '.stage-canvas')).toBeGreaterThan(0.95)
  await expect.poll(() => opacity(page, '.stage-map')).toBeLessThan(0.05)
  await toStep(page, STEP.seifa)
  await expect(page.locator('.map-legend.is-on')).toContainText('D1')
  await expect.poll(() => opacity(page, '.stage-map')).toBeGreaterThan(0.95)
  await toStep(page, STEP.dots)   // reverse
  await expect.poll(() => opacity(page, '.stage-canvas')).toBeLessThan(0.05)
  await expect(page.locator('.map-legend.is-on')).toContainText('up to 20 residents')
  if (shots) { await page.waitForTimeout(2500); await page.screenshot({ path: `${shots}/population-map.png` }) }
  expect(errs).toEqual([])
})

test('fast jumps through the whole story settle in a consistent state', async ({ page }) => {
  const errs = errors(page)
  await page.goto('/'); await noSmooth(page)
  for (const k of [STEP.status, 2, STEP.lq, STEP.reset, 0, STEP.seifa, 1]) await toStep(page, k)
  await expect.poll(() => opacity(page, '.stage-map')).toBeGreaterThan(0.95)
  await expect.poll(() => opacity(page, '.stage-canvas')).toBeLessThan(0.05)
  expect(errs).toEqual([])
})

test('keyboard paging advances the story', async ({ page }) => {
  await page.goto('/'); await noSmooth(page)
  await page.locator('[data-step]').nth(23).waitFor({ state: 'attached' })
  const before = await page.evaluate(() => scrollY)
  await page.locator('body').press('PageDown'); await page.locator('body').press('PageDown')
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 200)
})

test('changing language keeps the reader in place', async ({ page }) => {
  await page.goto('/'); await noSmooth(page)
  await toStep(page, STEP.lq); await page.waitForTimeout(500)
  const y = await page.evaluate(() => scrollY)
  // Native click: Playwright's actionability scroll would itself move a sticky-header button's page.
  await page.getByRole('button', { name: 'ES', exact: true }).evaluate(b => (b as HTMLButtonElement).click())
  await expect(page.getByRole('heading', { name: 'Especialización' }).first()).toBeAttached()
  expect(Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(5)
})

test('anchor links land on their chapter, including legacy ones', async ({ page }) => {
  await page.goto('/#settlement'); await noSmooth(page)
  await expect(page.locator('#settlement')).toBeInViewport()
  await expect(page.locator('.story-stage .maplibregl-canvas')).toBeVisible({ timeout: 20_000 })
  for (const id of ['investment', 'specialisation', 'challenges', 'findings', 'observatory']) {
    await page.goto('/#' + id)
    await expect(page.locator('#' + id), id).toBeInViewport()
  }
})

test('contents menu navigates to a chapter', async ({ page }) => {
  await page.goto('/'); await noSmooth(page)
  await page.getByText('Contents', { exact: true }).click()
  await page.getByRole('link', { name: /Investment/ }).click()
  await expect(page.locator('#investment h2')).toBeInViewport()
})

test('Spanish switch persists and keeps identical figures', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'ES', exact: true }).click()
  await expect(page.getByText('No está afiliado, avalado ni encargado por Western Downs Regional Council.', { exact: false }).first()).toBeAttached()
  await expect(page.getByText('35.452').first()).toBeAttached()
  await expect(page.getByText('Five things to know')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await expect(page.getByText('Anatomía de una economía regional').first()).toBeVisible()
})

test('observatory shows ERP 2025, counts stay comparable, and unavailable periods are explicit', async ({ page }) => {
  await page.goto('/#observatory')
  const obs = page.locator('#observatory')
  await obs.locator('#obs-metric').selectOption('erp')
  await obs.locator('#obs-year').selectOption('2025')
  await expect(obs.locator('.obs-card strong').first()).toHaveText('35,452')
  await expect(obs.locator('.obs-bar').filter({ hasText: 'Queensland' }).locator('i')).toHaveCount(0)
  await obs.locator('#obs-metric').selectOption('income')
  await expect(obs.getByText('Not available for this period').first()).toBeVisible()
  await obs.locator('#obs-metric').selectOption('unemployment')
  await obs.locator('#obs-year').selectOption('2021')
  await expect(obs.getByText('4.6', { exact: true })).toBeVisible()
})

test('content stays visible with reduced motion', async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto('/#opportunities')
  await expect(page.locator('#opportunities .takeaways')).toHaveCSS('opacity', '1')
  await expect(page.locator('.opening h1')).toBeAttached()
  await page.close()
})

test('social and SEO metadata are present', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://western-downs-economic-observatory.pages.dev/')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og\.jpg$/)
  expect(JSON.parse(await page.locator('script[type="application/ld+json"]').innerText()).author.name).toBe('Juan David Muñoz Mendivelso')
  for (const path of ['/robots.txt', '/sitemap.xml', '/og.jpg', '/favicon.svg']) expect((await page.request.get(path)).status(), path).toBe(200)
})

for (const [name, width, height] of [['375', 375, 667], ['390', 390, 844], ['430', 430, 932], ['768', 768, 1024], ['1024', 1024, 768], ['1440', 1440, 900], ['1920', 1920, 1080]] as const) {
  test(`no horizontal overflow at ${name}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    for (const id of ['settlement', 'investment', 'opportunities', 'observatory', 'methodology']) {
      await page.locator('#' + id).scrollIntoViewIfNeeded()
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), id).toBeLessThanOrEqual(0)
    }
    if (shots && (width === 390 || width === 1440)) { await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(1200); await page.screenshot({ path: `${shots}/${width === 390 ? 'mobile' : 'desktop'}-hero-${width}.png` }) }
  })
}

test('printable brief and PDF are served', async ({ page, request }) => {
  await page.goto('/brief.html')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Independent Economic Intelligence Brief')
  await expect(page.locator('ul:empty')).toHaveCount(0)
  const pdf = await request.get('/western-downs-economic-intelligence-brief.pdf')
  expect(pdf.status()).toBe(200)
  expect(pdf.headers()['content-type']).toContain('pdf')
})

test.describe('motion and robustness', () => {
  test('resizing mid-story keeps the scene and re-renders the stage', async ({ page }) => {
    const errs = errors(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/'); await noSmooth(page); await toStep(page, STEP.lq)
    await expect.poll(() => opacity(page, '.stage-canvas')).toBeGreaterThan(0.95)
    await page.setViewportSize({ width: 900, height: 1000 })
    await toStep(page, STEP.lq)
    await expect.poll(() => page.locator('.stage-canvas').evaluate(c => (c as HTMLCanvasElement).width)).toBeLessThan(2 * 900 + 1)
    await expect.poll(() => opacity(page, '.stage-canvas')).toBeGreaterThan(0.95)
    expect(errs).toEqual([])
  })

  test('missing basemap tiles and dot file degrade gracefully', async ({ page }) => {
    const pageErrors: string[] = []; page.on('pageerror', e => pageErrors.push(e.message))
    await page.route(/tiles\.openfreemap\.org|population-dots\.geojson/, r => r.abort())
    await page.goto('/'); await noSmooth(page); await page.mouse.wheel(0, 300)
    await toStep(page, STEP.lq)
    await expect.poll(() => opacity(page, '.stage-canvas')).toBeGreaterThan(0.95)
    await page.goto('/#observatory'); await expect(page.locator('#observatory h2')).toBeVisible()
    expect(pageErrors).toEqual([])
  })

  test('the map really paints, and differently per scene', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/'); await noSmooth(page); await page.mouse.wheel(0, 300)
    await expect(page.locator('.stage-canvas-map.is-ready')).toBeAttached({ timeout: 20_000 })
    const shot = async (k: number) => { await toStep(page, k); await page.waitForTimeout(1500); return page.locator('.story-stage').screenshot() }
    const a = await shot(1), b = await shot(STEP.dots)
    expect(a.length).toBeGreaterThan(30_000); expect(b.length).toBeGreaterThan(30_000) // a blank stage compresses to a few KB
    expect(a.equals(b)).toBe(false)
  })

  test('animation loops stop when scrolling stops', async ({ page }) => {
    await page.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); (window as unknown as { __raf: number }).__raf = 0
      window.requestAnimationFrame = cb => { (window as unknown as { __raf: number }).__raf++; return raf(cb) } })
    await page.goto('/'); await noSmooth(page); await page.mouse.wheel(0, 300)
    await expect(page.locator('.stage-canvas-map.is-ready')).toBeAttached({ timeout: 20_000 })
    await toStep(page, STEP.lq); await page.waitForTimeout(2500)
    const before = await page.evaluate(() => (window as unknown as { __raf: number }).__raf)
    await page.waitForTimeout(1000)
    expect(await page.evaluate(() => (window as unknown as { __raf: number }).__raf) - before).toBeLessThan(5)
  })

  test('reduced motion settles the visual state at once', async ({ browser }) => {
    const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
    await page.goto('/'); await noSmooth(page); await toStep(page, STEP.lq)
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
    expect(await opacity(page, '.stage-canvas')).toBeGreaterThan(0.99)
    await page.close()
  })

  test('mobile: compact stage stays above the text and scenes still transform', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
    await page.goto('/'); await noSmooth(page)
    const ratio = await page.locator('.stage-canvas').evaluate(c => c.getBoundingClientRect().height / (c.parentElement as HTMLElement).getBoundingClientRect().height)
    expect(ratio).toBeGreaterThan(0.5); expect(ratio).toBeLessThan(0.6)
    expect(await page.locator('.story-stage').evaluate(e => getComputedStyle(e).zIndex)).toBe('2')
    await toStep(page, STEP.reset); await expect.poll(() => opacity(page, '.stage-canvas')).toBeGreaterThan(0.95)
    await toStep(page, STEP.dots); await expect.poll(() => opacity(page, '.stage-canvas')).toBeLessThan(0.05)
    await page.close()
  })
})

test.describe('regional development intelligence', () => {
  const canvasSig = (page: Page) => page.locator('.stage-canvas').evaluate(c => (c as HTMLCanvasElement).toDataURL('image/png').length)
  test('the opportunity matrix transforms as the reader scrolls, forward and back', async ({ page }) => {
    const errs = errors(page)
    await page.goto('/'); await noSmooth(page)
    await toStep(page, STEP.matrixLq); await expect.poll(() => opacity(page, '.stage-canvas')).toBeGreaterThan(0.95); await page.waitForTimeout(700)
    const a = await canvasSig(page)
    await toStep(page, STEP.quadrants); await page.waitForTimeout(900)
    const b = await canvasSig(page)
    await toStep(page, STEP.outlook); await page.waitForTimeout(900)
    const c = await canvasSig(page)
    expect(new Set([a, b, c]).size).toBe(3)
    await toStep(page, STEP.matrixLq); await page.waitForTimeout(900)   // reverse retraces the same state
    expect(Math.abs((await canvasSig(page)) - a)).toBeLessThan(a * 0.02)
    await expect(page.locator('#intelligence')).toContainText('Regional Development Intelligence')
    await expect(page.locator('[data-step]').nth(STEP.quadrants).locator('.data-table tbody tr')).toHaveCount(19)
    expect(errs).toEqual([])
  })

  test('scorecard switches dimensions, shows periods and no composite score', async ({ page }) => {
    const errs = errors(page)
    await page.goto('/#development-intelligence')
    const sec = page.locator('#intelligence')
    await expect(sec).toBeInViewport()
    await expect(sec).toContainText('not endorsed, accredited or prescribed by EDA')
    await expect(sec.locator('.score-table')).toContainText('5,215')
    await sec.getByRole('tab', { name: /Housing and liveability/ }).click()
    await expect(sec.getByRole('tab', { name: /Housing and liveability/ })).toHaveAttribute('aria-selected', 'true')
    await expect(sec.locator('.score-table')).toContainText('September quarter 2026')
    await sec.getByRole('tab', { name: /Environmental sustainability/ }).click()
    await expect(sec.locator('.gap-cell').first()).toContainText('Not yet measured')
    await expect(sec).not.toContainText(/overall score|composite index|ranking:/i)
    await expect(sec.locator('.avail-table tbody tr')).toHaveCount(8)
    await expect(sec.locator('.align-table tbody tr')).toHaveCount(8)
    expect(errs).toEqual([])
  })

  test('Spanish keeps the same figures and translates the section', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('wd-language', 'es'))
    await page.goto('/#development-intelligence')
    const sec = page.locator('#intelligence')
    await expect(sec).toContainText('Inteligencia para el Desarrollo Regional')
    await expect(sec.locator('.score-table')).toContainText('5.215')
    await expect(sec).toContainText('No está avalado')
  })
})

test('pre-rendered opening matches what React renders (EN and ES) and hydrates without errors', async ({ page, request }) => {
  const html = await (await request.get('/')).text()
  const shell = (lang: 'en' | 'es') => { const part = html.split('<template id="shell-es">')[lang === 'en' ? 0 : 1]; return ['hero-dek', 'wm-sub', 'kicker light'].map(c => part.match(new RegExp(`class="${c}">([^<]*)`))?.[1].trim()) }
  for (const lang of ['en', 'es'] as const) {
    const errs = errors(page)
    await page.addInitScript(l => localStorage.setItem('wd-language', l), lang)
    await page.goto('/'); await expect(page.locator('.story-step')).toHaveCount(37)
    const live = await page.evaluate(() => ['.hero-dek', '.wm-sub', '.opening .kicker'].map(s => document.querySelector(s)!.textContent!.trim()))
    expect(live).toEqual(shell(lang))
    expect(errs).toEqual([])
  }
})

test.describe('Council strategy: Tracking Western Downs 2028', () => {
  test('map → chart hand-offs, register, scenario tool and Spanish', async ({ page }) => {
    const errs = errors(page)
    await page.goto('/'); await noSmooth(page)
    await toStep(page, STEP.visitor); await expect.poll(() => opacity(page, '.stage-canvas')).toBeLessThan(0.05)
    await toStep(page, STEP.pillars); await expect.poll(() => opacity(page, '.stage-canvas')).toBeGreaterThan(0.95)
    await toStep(page, STEP.lqCouncil); await expect.poll(() => opacity(page, '.stage-canvas')).toBeGreaterThan(0.95) // reverse
    await expect(page.locator('#tracker-register tbody tr').first()).toBeAttached()
    await expect(page.locator('#tracker-register .register-table tbody tr')).toHaveCount(14)
    await expect(page.locator('#tracker-register')).toContainText('21.5')
    await expect(page.locator('#tracker-register')).toContainText('Not directly comparable — methodological differences')
    const out = page.locator('.sim-out dd').first(); await expect(out).toHaveText('A$1,500,000')
    await page.locator('.sim-inputs input').first().fill('20000'); await expect(out).toHaveText('A$3,000,000')
    await expect(page.locator('.sim-out .not-est dd')).toHaveCount(3)
    await page.getByRole('button', { name: 'ES', exact: true }).evaluate(b => (b as HTMLButtonElement).click())
    await expect(page.locator('#tracker-register h2')).toHaveText('Registro de metas')
    expect(errs).toEqual([])
  })
})
