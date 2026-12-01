// Design tokens shared by CSS (mirrored as custom properties in styles.css), D3 charts and MapLibre styles.
export const colors = {
  forest: '#173D35', deep: '#102923', gold: '#C9A45C', goldDark: '#75581F', sand: '#E8DDCB', ivory: '#F8F6F0',
  paper: '#F1ECE2', terracotta: '#B76E51', slate: '#52616B', charcoal: '#202524', ink: '#2B3431',
  water: '#CBD5D3', road: '#DCCFB8', grid: '#DDD6C8', muted: '#6B7570',
}

export type SocialKey = 'income' | 'rent' | 'participation' | 'unemployment'
// Fixed class breaks for the four Western Downs SA2s (values in public/data/social.geojson); legend shows the breaks.
const ramp = ['#E8DDCB', '#B9C2A6', '#6F8F79', '#173D35']
const warm = ['#EFE0CF', '#DDB096', '#C5866A', '#8F4A33']
export const socialScale: Record<SocialKey, { breaks: [number, number, number]; colors: string[]; unit: 'aud' | 'pct' }> = {
  income: { breaks: [1100, 1300, 1500], colors: ramp, unit: 'aud' },
  rent: { breaks: [190, 220, 245], colors: ramp, unit: 'aud' },
  participation: { breaks: [50, 58, 61], colors: ramp, unit: 'pct' },
  unemployment: { breaks: [3, 4, 6], colors: warm, unit: 'pct' },
}

// Investment status: colour plus a distinct glyph so status never depends on colour alone.
export const statusStyle: Record<string, { color: string; glyph: string }> = {
  Complete: { color: colors.forest, glyph: '●' },
  'Recently completed': { color: '#3F7A68', glyph: '◕' },
  Underway: { color: colors.goldDark, glyph: '◑' },
  Approved: { color: colors.slate, glyph: '○' },
}
