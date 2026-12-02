# Visual regression (Phase 3 → Phase 4)

- **Before:** `docs/screenshots/phase3/` (commit bf01d24).
- **After:** `docs/screenshots/phase4/`.

Both sets come from `node e2e/story-capture.mjs <url> <dir> <width> [t]`. It captures every one of the 24 story steps while the step's visual is settled, at 1440×900 and 390×844 (iPhone 13 width). With `t`, it also captures each step mid-transition (80% of the step); four of those transition frames are kept (`*-t.jpg`). Every run reported 0 px horizontal overflow and no console errors.

## Changes per scene

| Step | File | What changed | Intended? |
|---|---|---|---|
| All | `*-step-*.jpg` | Header subtitle and kickers in sentence case (were tracked capitals) | Yes (typography) |
| 00–06 map | `1440-step-00…06` | Same framing. The basemap fades in after the tiles are warm, so no partial tiles are visible | Yes |
| 05–06 legend | `1440-step-06.jpg` | Land-use legend values with locale separators | Yes |
| 06→07 | `1440-step-06-t.jpg` | Mid-transition: the age-table title and "Dataset changed" label fade in while the dots leave the map | Yes (new frame) |
| 08 pyramid (mobile) | `390-step-08.jpg` | Wider gap between the halves; age labels no longer touch the dots | Yes (fix) |
| 13→14 jobs | `390-step-13-t.jpg`, `390-step-14.jpg` | The Census jobs title no longer sits on top of "Jobs by industry, ranked" | Yes (fix) |
| 15 shares | `*-step-15.jpg` | Share labels that a Queensland tick would cross are placed after the tick | Yes (fix) |
| 15 shares (ES, phone) | (manual capture) | Long Spanish canvas titles shrink to fit the 390 px stage instead of being clipped | Yes (fix) |
| 21 SEIFA | `1440-step-21-t.jpg` | Transition into the investment chart: map fades and bubbles reveal by status in sequence | Yes |
| 22–23 investment | `*-step-22/23` | Bubbles staggered by status during the morph; settled frame unchanged | Yes |
| Observatory, methodology | (not part of the story capture) | Selects labelled; dashboard numbers tween; press feedback on buttons | Yes |

No figure, label text (other than number formatting and letter case) or colour mapping changed. Data values were checked by the e2e "verified headline figures" and "identical figures in Spanish" tests.

## How to re-run

```bash
npm run build && npx vite preview --port 4177 &
node e2e/story-capture.mjs http://127.0.0.1:4177/ /tmp/shots 1440 t
node e2e/story-capture.mjs http://127.0.0.1:4177/ /tmp/shots 390 t
```

Compare the result against `docs/screenshots/phase4/`. The comparison is manual: there is no pixel-diff threshold. The MapLibre basemap tiles come from a live service and change over time, so pixel diffs of map scenes would flag noise. A diff threshold restricted to the chart scenes (07–18, 21–23) is a reasonable next step if this becomes a CI gate.
