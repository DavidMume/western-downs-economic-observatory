// Scene configuration: one entry per scroll step. `stage` decides which persistent visual (map or chart canvas)
// is shown; `id` marks the first step of a chapter (anchor target, kept compatible with earlier deep links).
export type Stage = 'map' | 'chart'
export const STEPS = [
  { key: 'opening', stage: 'map', chapter: 'territory' },
  { key: 'queensland', stage: 'map', chapter: 'territory', id: 'territory' },
  { key: 'brisbane', stage: 'map', chapter: 'territory' },
  { key: 'boundary', stage: 'map', chapter: 'territory' },
  { key: 'towns', stage: 'map', chapter: 'territory' },
  { key: 'dots', stage: 'map', chapter: 'settlement', id: 'settlement' },
  { key: 'landuse', stage: 'map', chapter: 'settlement' },
  // Social geography stays on the same map and camera as the population dots (one cartographic sequence).
  { key: 'income', stage: 'map', chapter: 'social', id: 'social' },
  { key: 'unemployment', stage: 'map', chapter: 'social' },
  { key: 'seifa', stage: 'map', chapter: 'social' },
  { key: 'reset', stage: 'chart', chapter: 'demography', id: 'demography' },
  { key: 'pyramid', stage: 'chart', chapter: 'demography' },
  { key: 'groups', stage: 'chart', chapter: 'demography' },
  { key: 'erp', stage: 'chart', chapter: 'population', id: 'population' },
  { key: 'index', stage: 'chart', chapter: 'population' },
  { key: 'outlook', stage: 'chart', chapter: 'population' },
  { key: 'workers', stage: 'chart', chapter: 'economy', id: 'economy' },
  { key: 'clusters', stage: 'chart', chapter: 'economy' },
  { key: 'bars', stage: 'chart', chapter: 'economy' },
  { key: 'shares', stage: 'chart', chapter: 'specialisation', id: 'specialisation' },
  { key: 'lq', stage: 'chart', chapter: 'specialisation' },
  // The five industries the Council's strategy quantifies keep their positions while its own quotients are added.
  { key: 'lqCouncil', stage: 'chart', chapter: 'specialisation' },
  { key: 'waterfall', stage: 'chart', chapter: 'change', id: 'change' },
  { key: 'residual', stage: 'chart', chapter: 'change' },
  // The residual per worker becomes the vertical axis of the opportunity matrix.
  { key: 'matrixLq', stage: 'chart', chapter: 'change' },
  { key: 'matrix', stage: 'chart', chapter: 'change' },
  { key: 'quadrants', stage: 'chart', chapter: 'change' },
  { key: 'status', stage: 'chart', chapter: 'investment', id: 'investment' },
  { key: 'locality', stage: 'chart', chapter: 'investment' },
  // Back to the map (same camera as the settlement steps) for destinations, then the Council's tourism targets.
  { key: 'visitor', stage: 'map', chapter: 'visitor', id: 'visitor' },
  { key: 'visitorTargets', stage: 'chart', chapter: 'visitor' },
  { key: 'constraints', stage: 'chart', chapter: 'constraints', id: 'constraints' },
  // Tracking Western Downs 2028: framework → Census baselines → growth paths → a nominal target crossed → status of all.
  { key: 'pillars', stage: 'chart', chapter: 'tracker', id: 'tracker' },
  { key: 'skills', stage: 'chart', chapter: 'tracker' },
  { key: 'growthPaths', stage: 'chart', chapter: 'tracker' },
  { key: 'approvals', stage: 'chart', chapter: 'tracker' },
  { key: 'scorecard', stage: 'chart', chapter: 'tracker' },
] as const satisfies readonly { key: string; stage: Stage; chapter: string; id?: string }[]

export type StepKey = typeof STEPS[number]['key']
export const S = Object.fromEntries(STEPS.map((s, i) => [s.key, i])) as Record<StepKey, number>
export const CHAPTERS = ['territory', 'settlement', 'social', 'demography', 'population', 'economy', 'specialisation', 'change', 'investment', 'visitor', 'constraints', 'tracker', 'opportunities', 'intelligence', 'observatory', 'methodology'] as const

/** Layout region for a visual inside the sticky stage: beside the cards on desktop, above them on phones and tablets. */
// On phones and tablets the stage itself is only the top 55% of the screen, so the box fills it.
export function stageBox(W: number, H: number) {
  if (W < 1000) return { x: 16, y: 52, w: W - 32, h: H - 68 }
  const x = Math.round(Math.min(560, W * 0.42))
  return { x, y: 96, w: W - x - 64, h: H - 170 }
}
export type Box = ReturnType<typeof stageBox>
