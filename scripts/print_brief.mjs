import {chromium} from '@playwright/test'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage()
await page.goto(pathToFileURL(process.cwd()+'/public/brief.html').href)
await page.pdf({path:'public/western-downs-economic-intelligence-brief.pdf',format:'A4',printBackground:true,preferCSSPageSize:true})
await browser.close()
