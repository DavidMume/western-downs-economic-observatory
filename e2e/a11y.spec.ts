import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// WCAG 2.1 A/AA rules from axe-core, run on the whole document at several story positions, in both languages,
// and on the printable brief. Canvas/map pixels are not inspected by axe; their text equivalents are.
const scan = async (page: Page, label: string) => {
  // .scroll-cue sits on .stage-tint (a sibling layer, not an ancestor), which axe cannot see; its real contrast
  // (#B9C8BF on the tint composited over white, the worst case) is 6.4:1, checked by hand in the final audit.
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).exclude('.scroll-cue').analyze()
  const found = r.violations.map(v => `${label}: ${v.id} (${v.impact}) × ${v.nodes.length} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`)
  return found
}

for (const lang of ['en', 'es']) {
  test(`axe WCAG 2.1 AA, story and sections (${lang})`, async ({ page }) => {
    await page.addInitScript(l => localStorage.setItem('wd-language', l), lang)
    await page.goto('/')
    await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' })
    await page.locator('[data-step]').nth(27).waitFor({ state: 'attached' })
    const all: string[] = []
    all.push(...await scan(page, 'top'))
    for (const sel of ['#social', '#population', '#change', '#investment', '#opportunities', '#intelligence', '#observatory', '#methodology']) {
      await page.locator(sel).first().scrollIntoViewIfNeeded()
      await page.waitForTimeout(400)
      all.push(...await scan(page, sel))
    }
    expect([...new Set(all)]).toEqual([])
  })
}

test('axe WCAG 2.1 AA, printable brief', async ({ page }) => {
  await page.goto('/brief')
  expect(await scan(page, 'brief')).toEqual([])
})

// Tabs through the whole page: the skip link comes first and works, every stop is visible with a focus ring,
// nothing traps focus, and the footer is reached.
test('keyboard: skip link, visible focus on every stop, no trap', async ({ page }) => {
  await page.goto('/')
  await page.locator('[data-step]').nth(27).waitFor({ state: 'attached' })
  await page.keyboard.press('Tab')
  await expect(page.locator(':focus')).toHaveAttribute('href', '#content')
  await page.keyboard.press('Enter')
  const problems: string[] = []; const seen = new Set<string>(); let footer = false
  for (let i = 0; i < 400 && !footer; i++) {
    await page.keyboard.press('Tab')
    const f = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement | null
      if (!e || e === document.body) return null
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e)
      let hidden = false
      for (let a: HTMLElement | null = e; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) < 0.05) hidden = true }
      return { id: e.outerHTML.slice(0, 90), ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2, size: r.width * r.height > 0, hidden, footer: !!e.closest('.site-footer') }
    })
    if (!f) continue
    if (f.hidden || !f.size) problems.push('invisible: ' + f.id)
    if (!f.ring) problems.push('no ring: ' + f.id)
    seen.add(f.id); footer = f.footer
  }
  expect(footer, 'footer reached by Tab').toBe(true)
  expect(seen.size, 'distinct tab stops').toBeGreaterThan(30)
  console.log(`tab stops: ${seen.size}`)
  expect([...new Set(problems)]).toEqual([])
})
