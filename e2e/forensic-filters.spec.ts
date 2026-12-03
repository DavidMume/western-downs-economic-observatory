import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import type {Data} from '../src/types'
const data=JSON.parse(readFileSync(new URL('../public/data/observatory.json',import.meta.url),'utf8')) as Data

for(const lang of ['en','es'] as const){
 test(`all 800 dashboard filter combinations preserve values and missing periods (${lang})`,async({page})=>{
  test.setTimeout(240_000)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.addInitScript(l=>localStorage.setItem('wd-language',l),lang)
  await page.goto('/#observatory')
  const cards=page.locator('.obs-card strong')
  const locale=lang==='en'?'en-AU':'es-CO',na=lang==='en'?'Not available for this period':'No disponible para este periodo'
  let cases=0
  for(const metric of ['erp','population','income','rent','participation','unemployment','dependency','workplaceHHI']){
   await page.locator('#obs-metric').selectOption(metric)
   for(const year of [2011,2016,2021,2025]){
    await page.locator('#obs-year').selectOption(String(year))
    const digits=metric==='workplaceHHI'?3:['population','erp','income','rent'].includes(metric)?0:1
    const expected=(r:typeof data.regions[number])=>{
     const value=metric==='erp'?(r.erp.series as Record<string,number>)[String(year)]??null:metric==='population'?r.history.find(h=>h.year===year)?.population??null:year===2021?(r as unknown as Record<string,number>)[metric]:null
     return value===null?na:value.toLocaleString(locale,{maximumFractionDigits:digits,minimumFractionDigits:digits===1?1:0})
    }
    for(const a of data.regions){
     await page.locator('#obs-region').selectOption(a.code)
     for(const b of data.regions){
      await page.locator('#obs-compare').selectOption(b.code)
      await expect(cards.nth(0)).toHaveAttribute('aria-label',expected(a))
      await expect(cards.nth(1)).toHaveAttribute('aria-label',expected(b))
      await expect(cards.nth(0)).toHaveText(expected(a))
      await expect(cards.nth(1)).toHaveText(expected(b))
      cases++
     }
    }
   }
  }
  expect(cases).toBe(800)
 })
}
