import { test, expect, type Page } from '@playwright/test'
const shots=process.env.SCREENSHOTS
const errors=(page:Page)=>{const list:string[]=[];page.on('console',m=>{if(m.type()==='error')list.push(m.text())});page.on('pageerror',e=>list.push(e.message));return list}

test('narrative loads with verified headline figures and no errors',async({page})=>{
 const errs=errors(page)
 await page.goto('/')
 await expect(page.getByText('33,843').first()).toBeVisible()
 await expect(page.getByText('35,452')).toBeAttached()
 await expect(page.getByText('This is an independent research and portfolio project.')).toBeAttached()
 if(shots){await page.setViewportSize({width:1440,height:900});await page.waitForTimeout(800);await page.screenshot({path:`${shots}/desktop-en.png`})}
 await page.locator('#settlement').scrollIntoViewIfNeeded()
 await expect(page.locator('#settlement canvas')).toBeVisible({timeout:20_000})
 expect(errs.filter(e=>!/tile\.openstreetmap/.test(e))).toEqual([])
})

test('anchor navigation and scroll back up keep the map',async({page})=>{
 await page.goto('/#settlement')
 await expect(page.locator('#settlement canvas')).toBeVisible({timeout:20_000})
 if(shots)await page.locator('#settlement').screenshot({path:`${shots}/population-map.png`})
 await page.goto('/#territory')
 for(const y of [800,1600,2400,800])await page.mouse.wheel(0,y-400)
 await expect(page.locator('#territory canvas')).toBeVisible()
})

test('Spanish switch persists and keeps identical figures',async({page})=>{
 await page.goto('/')
 await page.getByRole('button',{name:'ES',exact:true}).click()
 await expect(page.getByText('No está afiliado, avalado ni encargado por Western Downs Regional Council.',{exact:false})).toBeAttached()
 await expect(page.getByText('33.843').first()).toBeVisible()
 await page.reload()
 await expect(page.locator('html')).toHaveAttribute('lang','es')
 await expect(page.getByText('Anatomía de una economía regional')).toBeVisible()
})

test('observatory shows ERP 2025 and marks unavailable periods',async({page})=>{
 await page.goto('/#observatory')
 const obs=page.locator('#observatory')
 await obs.getByLabel('Indicator').selectOption('erp')
 await obs.getByLabel('Reference year').selectOption('2025')
 await expect(obs.getByText('35,452')).toBeVisible()
 await obs.getByLabel('Indicator').selectOption('income')
 await expect(obs.getByText('Not available for this period').first()).toBeVisible()
 await obs.getByLabel('Indicator').selectOption('unemployment')
 await obs.getByLabel('Reference year').selectOption('2021')
 await expect(obs.getByText('4.6',{exact:true})).toBeVisible()
})

for(const [name,width,height] of [['iphone-se',375,667],['tablet',768,1024],['desktop',1440,900]] as const){
 test(`no horizontal overflow at ${name}`,async({page})=>{
  await page.setViewportSize({width,height})
  await page.goto('/')
  await page.locator('#observatory').scrollIntoViewIfNeeded()
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  if(shots&&name==='iphone-se'){await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(500);await page.screenshot({path:`${shots}/mobile-en.png`})}
 })
}

test('printable brief and PDF are served',async({page,request})=>{
 await page.goto('/brief.html')
 await expect(page.getByRole('heading',{level:1})).toContainText('Independent Economic Intelligence Brief')
 const pdf=await request.get('/western-downs-economic-intelligence-brief.pdf')
 expect(pdf.status()).toBe(200)
 expect(pdf.headers()['content-type']).toContain('pdf')
})
