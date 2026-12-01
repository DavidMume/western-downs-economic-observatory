from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1]
def main():
 d=json.loads((ROOT/'public/data/observatory.json').read_text());r=d['regions'][0];q=d['regions'][-1]
 text=f'''# Economic Development Brief — Western Downs

Juan David Muñoz Mendivelso · Economist & Data Scientist · 1 December 2026

Independent research. Not commissioned or endorsed by Western Downs Regional Council.

## What the evidence shows

Western Downs recorded {r['population']:,.0f} usual residents in the 2021 Census, up {r['populationGrowth']:.1f}% from {r['history'][0]['population']:,.0f} in 2011 on harmonised 2021 geography. Growth slowed from 2011–2016 to 2016–2021. These are Census counts, not current estimated resident population.

The ABS 2021 LGA area is {d['geography']['area']:,.1f} km². The resulting Census population density is {r['population']/d['geography']['area']:.2f} persons per km². A large area and sparse overall density coexist with local concentrations. The synthetic dot map preserves published Mesh Block counts and does not locate households.

Agriculture, forestry and fishing accounted for {r['industries'][0]['workplace']:,.0f} employed people at workplaces in the region. Its Queensland-relative workplace location quotient was {r['industries'][0]['workplaceLQ']:.2f}. Utilities and mining also exceeded one. This establishes relative employment specialisation, not superior productivity or a causal development advantage.

There were {r['workplaceTotal']:,.0f} employed people with workplaces in Western Downs and {r['employed']:,.0f} employed residents. These populations differ. Their subtraction is not a measure of vacancies, labour shortages or net commuting.

The conventional demographic dependency ratio was {r['dependency']:.1f} people aged 0–14 or 65+ per 100 aged 15–64, compared with {q['dependency']:.1f} in Queensland. It measures age structure, not actual economic dependency. Median age was 38 in both areas.

Median weekly household income was A${r['income']:,.0f} and median weekly rent was A${r['rent']:,.0f} in 2021. These historical medians have different universes and cannot be divided to estimate housing stress. The 2025–2028 Workforce Plan identifies housing availability, training access and retention as constraints (p. 4).

## Implications to investigate

1. **Connect skills and supplier development with established industries.** Higher agricultural and utilities LQs justify investigating employer demand, supply-chain gaps and local procurement capacity. Expected benefit: more local participation in existing activity. Risk: sector dependence. Validate with employers before choosing interventions.
2. **Co-ordinate workforce and accommodation planning.** Align project phases with housing, training and service capacity. Expected benefit: reduced recruitment friction. Risk: transient construction demand can produce excess long-term capacity. Current RTA rents, approvals and project evidence are prerequisites.
3. **Measure resident opportunity separately from regional activity.** Track resident employment, workplace employment and future business counts together. Expected benefit: a clearer account of who benefits from growth. Risk: Census snapshots miss change after 2021.

These are the author’s research propositions, not adopted Council policy, impact estimates or investment advice.

## Method and limitations

LQ and HHI use 19 classified ANZSIC divisions; inadequately described/not stated employment is excluded consistently. Workplace HHI is {r['workplaceHHI']:.4f} on a 0–1 scale. Shift-share uses employed residents in the 2021 Time Series Profile, 2011–2021, with Queensland as benchmark. All three components sum to the observed industry change; the regional residual is descriptive.

ABS applies random adjustment to Census cells. The 688 selected Mesh Blocks sum to {d['mesh']['population']:,} people, {d['mesh']['residual']:+,} relative to the LGA total. Do not force these published totals to reconcile. Map dots represent 20 persons plus exact smaller remainders, uniformly sampled within polygons in EPSG:3577 with seed 37310. No address-level interpretation is valid.

This release does not estimate current ERP, business demography, GRP, causal effects, housing stress, SEIFA or spatial autocorrelation. It does not sum investment announcements as realised expenditure. Six selected projects retain the 2026 Development Status Report’s status terms (pp. 4 and 9). Their coordinates and jobs are unknown and remain null.

## Sources and reproducibility

- [ABS Census DataPacks](https://www.abs.gov.au/census/find-census-data/datapacks): GCP G01/G02/G04/G46/G54, TSP T01/T34, WPP W09; Queensland LGA and STE.
- [ABS 2021 Mesh Block Counts](https://www.abs.gov.au/census/guide-census-data/mesh-block-counts/2021), Tables 3 and 3.1.
- [ABS ASGS Edition 3 boundaries](https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files): LGA, SA2, STE and Mesh Blocks, GDA2020.
- [Council strategy and workforce documents](https://www.wdrc.qld.gov.au/Business-Development/Economic-Development/Economic-Development-Strategy): Strategy 2023–2028 p. 5; Workforce Plan 2025–2028 p. 4.
- [Council-hosted 2026 Development Status Report](https://www.wdrc.qld.gov.au/files/assets/public/v/1/business-amp-development/western-downs-development-status-report-2026-v7.pdf), pp. 4 and 9.
- Source register: `data/metadata/sources.json`; each original archive has SHA-256 provenance. Full methods: `docs/METHODOLOGY.md`.
'''
 (ROOT/'docs/ECONOMIC_DEVELOPMENT_BRIEF.md').write_text(text)
 (ROOT/'docs/ECONOMIC_FINDINGS.md').write_text(text)
 # Tiny Markdown renderer for controlled authored content: text is escaped, only links and emphasis supported.
 import html,re
 def inline(s):
  s=html.escape(s);s=re.sub(r'\[([^\]]+)\]\((https://[^)]+)\)',r'<a href="\2">\1</a>',s);s=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s);return s
 blocks=[]
 for block in text.split('\n\n'):
  if block.startswith('# '):blocks.append('<h1>'+inline(block[2:])+'</h1>')
  elif block.startswith('## '):blocks.append('<h2>'+inline(block[3:])+'</h2>')
  else:blocks.append('<p>'+inline(block).replace('\n','<br/>')+'</p>')
 (ROOT/'public/brief.html').write_text('<!doctype html><html lang="en-AU"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Western Downs · Economic Development Brief</title><style>body{font:17px/1.7 Georgia,serif;color:#183e32;max-width:850px;margin:60px auto;padding:0 25px}h1{font-size:44px;line-height:1.1}h2{font:24px Arial,sans-serif;margin-top:40px}a{color:inherit}button{padding:12px 18px;background:#183e32;color:white;border:0;cursor:pointer}@media print{body{margin:0;font-size:11pt}button{display:none}h2{break-after:avoid}p{orphans:3;widows:3}}</style><script src="/brief.js" defer></script><button id="print-brief">Print / Save as PDF</button>'+''.join(blocks)+'</html>')
if __name__=='__main__':main()
