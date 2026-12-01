import { test, expect, type Page } from '@playwright/test'
const shots = process.env.SCREENSHOTS
// Basemap tiles come from a third-party CDN; their transient failures are not page errors.
const errors = (page: Page) => { const list: string[] = []; page.on('console', m => { if (m.type() === 'error' && !/openfreemap/.test(m.text())) list.push(m.text()) }); page.on('pageerror', e => list.push(e.message)); return list }
const noSmooth = (page: Page) => page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' })

test('narrative loads with verified headline figures and no errors', async ({ page }) => {
  const errs = errors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Western Downs')
  await expect(page.getByText('Anatomy of a Regional Economy').first()).toBeVisible()
  await expect(page.getByText('33,843').first()).toBeAttached()
  await expect(page.getByText('35,452').first()).toBeAttached()
  await expect(page.getByText('This is an independent research and portfolio project.')).toBeAttached()
  if (shots) { await page.waitForTimeout(1500); await page.screenshot({ path: `${shots}/desktop-en.png` }) }
  await noSmooth(page)
  await page.locator('#atlas').scrollIntoViewIfNeeded()
  await expect(page.locator('#atlas canvas')).toBeVisible({ timeout: 20_000 })
  expect(errs).toEqual([])
})

test('atlas advances through its steps and shows the audited land-use split', async ({ page }) => {
  await page.goto('/'); await noSmooth(page)
  const steps = page.locator('.atlas-step')
  await expect(steps).toHaveCount(7)
  await steps.nth(5).evaluate(e => e.scrollIntoView({ block: 'center' }))
  await expect(page.locator('.map-legend')).toContainText('Primary production · 9,681')
  await steps.nth(6).evaluate(e => e.scrollIntoView({ block: 'center' }))
  await expect(page.locator('.map-legend')).toContainText('Dalby lies within the Wambo SA2')
  await expect(page.locator('#atlas canvas')).toBeVisible({ timeout: 20_000 })
  if (shots) { await page.waitForTimeout(3000); await page.screenshot({ path: `${shots}/population-map.png` }) }
})

test('anchor links land on their chapter, including atlas steps', async ({ page }) => {
  await page.goto('/#settlement')
  await expect(page.locator('#settlement')).toBeInViewport()
  await expect(page.locator('#atlas canvas')).toBeVisible({ timeout: 20_000 })
  await page.goto('/#investment')
  await expect(page.locator('#investment h2')).toBeInViewport()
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
  await page.goto('/#specialisation')
  await expect(page.locator('#specialisation .takeaways')).toHaveCSS('opacity', '1')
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
    for (const id of ['atlas', 'economy', 'investment', 'observatory', 'methodology']) {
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
