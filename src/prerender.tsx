// Server render of App before its data arrive (header + story opening), used by scripts/prerender.mjs.
import { renderToString } from 'react-dom/server'
import App from './App'

export function render(lang: 'en' | 'es') {
  ;(globalThis as { localStorage?: unknown }).localStorage = { getItem: () => lang, setItem: () => {} }
  return renderToString(<App />)
}
