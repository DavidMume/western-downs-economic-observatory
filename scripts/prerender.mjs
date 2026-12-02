// Writes App's pre-data render into index.html (EN in #root, ES in <template id="shell-es">), so the header and
// opening paint before any JavaScript and React hydrates them in place. Run after changing the opening or header:
//   node scripts/prerender.mjs   (also run by `npm run build`)
import { createServer } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { render } = await vite.ssrLoadModule('/src/prerender.tsx')
const en = render('en'), es = render('es')
await vite.close()
let html = readFileSync('index.html', 'utf8')
html = html.replace(/(<div id="root">)[\s\S]*?(<\/div><template id="shell-es">)[\s\S]*?(<\/template>)/, (_, a, b, c) => a + en + b + es + c)
writeFileSync('index.html', html)
console.log('prerendered', en.length, es.length)
