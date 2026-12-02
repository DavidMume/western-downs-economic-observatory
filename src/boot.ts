// Data requests start when this module is evaluated (before React renders), in parallel with the preload in
// index.html, so the story never waits for a JS → fetch chain. The map geometry is not on the critical path.
const get = (u: string) => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json() })
// Not started during prerendering (scripts/prerender.mjs runs App in Node, where the page has no origin).
const browser = typeof window !== 'undefined', pending = new Promise<never>(() => {})
export const boot = browser ? { data: get('/data/observatory.json'), geo: get('/data/regions.geojson') } : { data: pending, geo: pending }
boot.geo.catch(() => {}) // handled where used; avoid an unhandled rejection before then

