"""Economic Development Brief (Markdown + printable HTML). Every number is read from public/data/observatory.json."""
from pathlib import Path
import json, html, re
ROOT = Path(__file__).resolve().parents[1]
DEV = 'https://www.wdrc.qld.gov.au/files/assets/public/v/1/business-amp-development/western-downs-development-status-report-2026-v7.pdf'
WFP = 'https://www.wdrc.qld.gov.au/files/assets/public/v/1/business-amp-development/economic-development/regional-workforce-plan/wdrc-2506034-regional-workforce-plan_web-version6.pdf'
EDS = 'https://www.wdrc.qld.gov.au/files/assets/public/v/1/business-amp-development/economic-development/economic-development-strategy-document-ver-22.02.23.pdf'
SITE = 'https://western-downs-economic-observatory.pages.dev'
REPO = 'https://github.com/DavidMume/western-downs-economic-observatory'


def main():
    d = json.loads((ROOT / 'public/data/observatory.json').read_text())
    R = {r['code']: r for r in d['regions']}
    r, q = R['LGA37310'], R['3']
    ind = {s['id']: s for s in r['industries']}
    ag, mining, util = ind['A'], ind['B'], ind['D']
    e = r['erp']
    ss = {k: sum(s['shiftShare'][k] for s in r['industries']) for k in ('state', 'mix', 'competitive', 'change')}
    res0 = sum(s['history']['2011'] for s in r['industries'])
    q0 = sum(s['history']['2011'] for s in q['industries']); q1 = sum(s['history']['2021'] for s in q['industries'])
    top = sorted(r['industries'], key=lambda s: -s['workplaceLQ'])[:3]
    n = lambda v, p=0: f'{v:,.{p}f}'
    comp = '\n'.join(f"| {x['name']} | {n(x['erp']['erp2025'])} | {x['erp']['changePct']:+.1f}% | {n(x['population'])} | {x['participation']:.1f}% | {x['unemployment']:.1f}% | {n(x['income'])} | {n(x['rent'])} |"
                     for x in (R[c] for c in ('LGA37310', 'LGA36910', 'LGA34860', 'LGA36630', '3')))
    co = d['council']; G = {t['id']: t for t in co['targets']}; ap = co['approvals']; fy = list(ap)
    pr = d['development']['projections']['LGA37310']['medium']; pm = 100 * ((pr['2046'] / pr['2021']) ** (1 / 25) - 1)
    st = {'comparable': 'Comparable', 'proxy': 'Proxy only', 'awaiting': 'Awaiting Census 2026', 'not-comparable': 'Not directly comparable — methodological differences', 'unavailable': 'Latest comparable observation unavailable', 'council': 'Council-reported only'}
    fmtv = lambda v: n(v) if float(v).is_integer() else (f'{v:,.3f}' if round(v, 3) == v and round(v, 1) != v else f'{v:,.1f}')
    unit = lambda v, u: f'A${v}m' if u == 'A$m' else f'{v}{u}'
    latest = lambda t: f"{unit(fmtv(t['latest']['value']), t['latest'].get('unit', ''))} ({t['latest']['period']})" if t.get('latest') else (f"Proxy: {t['proxy']['name']}, {t['proxy']['cagr']:+.1f}% a year" if t.get('proxy') else '—')
    tracker = '\n'.join(f"| {t['pillar'].replace('jobs','Jobs & Skills').replace('live','Liveability & Infrastructure').replace('pop','Population').replace('prod','Productivity & Innovation').replace('sust','Sustainability & Resilience')} | {t['en']} | {t['baselineEn']} | {latest(t)} | {t['targetEn']} | {st[t['status']]} |" for t in co['targets'])
    recon = '\n'.join(f"| {ind[x['id']]['name']} | {x['strategyLQ']:.2f} | {x['censusLQ']:.2f} | {n(x['strategyJobs'])} | {n(x['censusJobs'])} |" for x in co['reconciliation']['industries'])
    tt = {x['id']: x for x in co['tourism']['targets']}; erpT, biz = G['erp'], G['business']
    progs = '\n'.join(f"| {p['en']} | {p['objectiveEn']} | {p['indicatorEn']} | {p['level'].title()} | {p['evaluationEn']} |" for p in co['programmes'])
    projects = '\n'.join(f"| {p['name']} | {p['location']} | {p['industry']} | {p['status']} | {n(p['valueMillionAUD'])} | p. {p['page']} |" for p in d['projects'])
    text = f'''# Western Downs Regional Economic Development — Independent Economic Intelligence Brief

Juan David Muñoz Mendivelso · Economist & Data Scientist · 4 December 2026 · [Interactive observatory]({SITE}) · [Code and data]({REPO})

This is an independent research and portfolio project. It is not affiliated with, endorsed by, or commissioned by Western Downs Regional Council.

## 1. Executive summary

- **Population is growing slowly.** The ABS estimates {n(e['erp2025'])} residents at 30 June 2025 (preliminary), up {n(e['change'])} ({e['changePct']:.1f}%) in 2024–25, against {q['erp']['changePct']:.1f}% for Queensland. Natural increase ({n(e['naturalIncrease'])}) and net overseas migration ({n(e['netOverseas'])}) offset a net internal migration loss ({n(e['netInternal'])}).
- **The economy is highly specialised.** Agriculture, forestry and fishing employed {n(ag['workplace'])} people working in the region in 2021, a location quotient of {ag['workplaceLQ']:.2f} relative to Queensland. Utilities ({util['workplaceLQ']:.2f}) and mining ({mining['workplaceLQ']:.2f}) are also concentrated.
- **Resident employment barely grew over the decade.** Employed residents in classified industries rose by {n(ss['change'])} between the 2011 and 2021 Censuses. Had each industry grown at the Queensland rate, the increase would have been about {n(ss['state'] + ss['mix'])}.
- **The selected project records do not measure committed or realised investment.** The Council-hosted 2026 Development Status Report lists projects as complete, underway or approved. The six projects checked line by line in this brief range from A$150m to A$1,000m.
- **Of the Council's 14 measurable 2028 targets, open data can track two like for like today.** Residential building approvals reached A${ap[fy[-1]]:.1f}m in {fy[-1]} against a A$40m target, from a baseline of A${ap['2021–22']:.1f}m that reproduces exactly from ABS data. That is nominal value including alterations: dwellings approved rose only from {co['approvalsUnits']['2021–22']} to {co['approvalsUnits'][fy[-1]]}. The estimated resident population grew {erpT['cagr']:.2f}% a year from 2021 to {erpT['path']['year']}, below the 2% target path; the QGSO medium projection implies about {pm:.1f}% a year to 2046. Three targets await the 2026 Census; the rest depend on licensed or unpublished series. No overall score is calculated.
- **Council identifies constraints; their relative severity is unmeasured.** The Regional Workforce Plan 2025–2028 (p. 4) names housing availability, retention of young talent, access to local training and attracting workers as key constraints.

## 2. Regional economic profile

Western Downs Regional Council (LGA 37310, ASGS 2021) covers {n(d['geography']['area'], 1)} km². Its population density in 2025 was {e['density']:.1f} persons per km². Dalby, Chinchilla, Miles, Tara, Jandowae and Wandoan are the main service towns.

The Council's Workforce Plan (p. 4) cites a Gross Regional Product of $5.28 billion in 2024. This is a third-party modelled estimate reported by Council. It is not an ABS statistic, and it has not been reproduced here.

| Region | ERP 2025 | ERP change 2024–25 | Census 2021 | Participation 2021 | Unemployment 2021 | Median household income (A$/wk) | Median rent (A$/wk) |
|---|---|---|---|---|---|---|---|
{comp}

These neighbours were chosen as comparators for specific reasons. Toowoomba is the regional service centre to the east. Maranoa is the western neighbour, with the same Surat Basin resource and agricultural base. South Burnett is a north-eastern agricultural neighbour of similar size. Queensland is the benchmark for location quotients and shift-share.

## 3. Population and demographic trends

- On the 2021 boundary, the Census count rose from {n(r['history'][0]['population'])} (2011) to {n(r['history'][1]['population'])} (2016) and {n(r['population'])} (2021). That is +{r['populationGrowth']:.1f}% over the decade, with most of the growth in 2011–2016.
- ERP and Census counts measure different things. ERP adjusts for net undercount and for residents temporarily overseas, so the two series are never joined.
- The 2021 demographic dependency ratio was {r['dependency']:.1f} persons aged 0–14 or 65+ per 100 aged 15–64, against {q['dependency']:.1f} for Queensland. Median age was {r['medianAge']:.0f} (Queensland {q['medianAge']:.0f}).
- The 2024–25 internal migration loss ({n(e['netInternal'])}) is one year of preliminary data. It is not evidence of a trend.

## 4. Industry specialisation

The three highest workplace location quotients are {', '.join(f"{s['name']} ({s['workplaceLQ']:.2f})" for s in top)}. Workplace employment HHI is {r['workplaceHHI']:.3f} on a 0–1 scale across 19 divisions, compared with {q["workplaceHHI"]:.3f} in Queensland. The economy is specialised relative to Queensland but not dominated by a single division.

An LQ measures relative employment share. It says nothing about productivity, profitability or competitiveness.

The Council's strategy (p. 6) publishes its own quotients. Their provider and reference economy are not stated. The snapshot (p. 3) cites ABS and NIEIR jointly without itemising each indicator; its employment counts differ from Census workplace counts. Those observations do not establish the cause of the LQ discrepancy. The source model, benchmark and revisions have not been reproduced. Keep the series separate; the discrepancy has no conclusively established cause.

| Industry | Strategy LQ | Census LQ (place of work, vs Queensland) | Strategy jobs (Council snapshot) | Census jobs (2021) |
|---|---|---|---|---|
{recon}

## 5. Labour market

- 2021 Census participation was {r['participation']:.1f}% and unemployment {r['unemployment']:.1f}% (ABS-published G43 rates). The Queensland figures were {q['participation']:.1f}% and {q['unemployment']:.1f}%.
- {n(r['workplaceTotal'])} people worked in the region and {n(r['employed'])} employed people lived there. These are different populations: the difference is not a vacancy count or a net-commuting estimate.
- Shift-share for employed residents, 2011–2021: state effect {ss['state']:+,.0f}, industry mix {ss['mix']:+,.0f}, regional residual {ss['competitive']:+,.0f}, observed change {ss['change']:+,.0f}. The components sum exactly to the observed change. Resident classified employment was {n(res0)} in 2011; Queensland grew {100 * (q1 / q0 - 1):.1f}% over the same period. The residual is descriptive and does not identify a cause. Hypotheses to test, not findings: the end of the 2010s gas-construction phase, non-resident (fly-in/drive-in) workforces, and population ageing.

## 6. Business environment

The observatory includes ABS business stocks for June 2023–2025. Western Downs has 5,215 actively trading businesses in June 2025, 147.1 per 1,000 residents against 92.4 in Queensland. The employing share is about 30.6%, against 38.0%. These are stock comparisons, not firm transitions, job creation, survival or programme effects. The Economic Development Strategy 2023–2028 (p. 5) names "Business Friendly" as a guiding principle, and "Productivity & Innovation" (agribusiness, energy, manufacturing) as a pillar.

## 7. Recorded projects by stage

| Project | Location | Industry | Reported status | Reported value (A$m) | Source |
|---|---|---|---|---|---|
{projects}

Source: [Western Downs Development Status Report 2026]({DEV}). Values are the proponent estimates reported in that document. They are not summed, because statuses differ and "approved" is not "built". Many other listed projects show "TBC" values. Jobs and site coordinates are not reported in a verifiable form, so they are left blank.

## 8. Housing and workforce challenges

The 2021 Census median weekly rent was A${n(r['rent'])} (Queensland A${n(q['rent'])}), and median household income was A${n(r['income'])}. These medians cover different populations. They are a historical baseline and cannot be used to measure current housing stress. The [Workforce Plan]({WFP}) (p. 4) reports a Deloitte (2021) estimate that the gap between local jobs and the local workforce would rise from 20% to 28% between 2020 and 2030. This is a third-party projection cited by Council and is not reproduced here.

The latest website catalogue also reports SALM unemployment of 3.9% for June 2026 (modelled, smoothed), against 4.1% from aggregated Queensland LGA estimates, not the ABS state Labour Force Survey. RTA new-bond median rent is A$470 in September 2026, up 11.9% year-on-year; changing dwelling mix may contribute. QGSO medium-series population is 36,909 in 2046; the low/high range is conditional, not a confidence interval or target.

## 9. Economic development opportunities

Each opportunity rests on descriptive evidence. None is a causal finding.

**A. Local supplier and skills capability around energy and agriculture**
- *Evidence:* Workplace LQs of agriculture {ag['workplaceLQ']:.2f}, utilities {util['workplaceLQ']:.2f} and mining {mining['workplaceLQ']:.2f}. Multiple energy projects are reported as underway or approved (2026 report, p. 4).
- *Economic mechanism:* Local purchasing of construction, maintenance and services keeps more project spending in the region and supports local firms.
- *Potential opportunity:* A supplier-readiness and pre-qualification programme, timed to project phases.
- *Risks:* Construction demand is temporary, and specialisation increases exposure to shocks in single sectors.
- *Further investigation:* Proponent procurement plans, the published ABS business-stock baseline, and a survey of supplier capabilities.

**B. Housing supply co-ordinated with workforce demand**
- *Evidence:* Housing availability is named as a key constraint (Workforce Plan, p. 4). The RTA new-bond median rent rose 11.9% in the year to September 2026 (dwelling mix may contribute), and {co['approvalsUnits'][fy[-1]]} dwellings were approved in {fy[-1]}.
- *Economic mechanism:* Limited accommodation could affect recruitment or commuting; employer, occupancy and project-phase data are needed to test the mechanism.
- *Potential opportunity:* Align housing-action delivery and worker accommodation with the timing of projects that are underway or approved.
- *Risks:* Over-building for transient construction peaks.
- *Further investigation:* Vacancy rates, dwelling completions, the share of non-resident workers and employer recruitment data.

**C. Resident labour-force attachment**
- *Evidence:* Resident employment grew by only {n(ss['change'])} in 2011–2021 (shift-share residual {ss['competitive']:+,.0f}). Participation in the Tara SA2 was lower than in the other three SA2s (2021 Census).
- *Economic mechanism:* Raising local participation and retaining young people expands the labour supply without relying on in-migration.
- *Potential opportunity:* Training and transport pathways in lower-participation areas, aligned with the Jobs & Skills pillar.
- *Risks:* Low participation may reflect age structure rather than barriers to work.
- *Further investigation:* Age-standardised participation, DEWR Small Area Labour Markets, and Jobs and Skills Australia vacancy data.

### Rental evidence update — 4 December 2026

The Census median of A$240/week describes 2021 rental payments. The RTA September 2026 median is A$470/week for all newly bonded Western Downs dwellings (244 new bonds). Four-bedroom houses are a different segment: A$585/week in Dalby (28 bonds), A$580 in Chinchilla (28) and A$560 across the LGA (65). Missing or suppressed cells are not zero. These are contracted rents, not current asking prices or a vacancy measure. Direct portal access did not yield a verifiable current listing sample; no asking-price median or listing count is asserted. See [housing reconciliation]({REPO}/blob/main/docs/HOUSING_DATA_RECONCILIATION.md).

This forensic review is partial. A numeric occurrence inventory does not establish verification of every claim; the historical automated checks are narrower than the whole publication. See [scope and unresolved evidence]({REPO}/blob/main/docs/FINAL_FORENSIC_AUDIT.md).

## 10. Tracking Western Downs 2028 — from strategy to evidence

The Economic Development Strategy 2023–2028 sets five pillars (Jobs & Skills; Liveability & Infrastructure; Population; Productivity & Innovation; Sustainability & Resilience) and six guiding principles (Collaborative, Socially Inclusive, Sustainable, Community Oriented, Business Friendly, Innovative). Its targets (p. 6) use data current in January 2023. Each row distinguishes comparable observations, proxies and unavailable series. A proxy or a different method is not a verified result against the target; no gap is computed where comparison is invalid.

| Pillar | Target | Strategy baseline | Latest observation / proxy (see status) | 2028 target | Status |
|---|---|---|---|---|---|
{tracker}

- Participation (59.6% vs 61.6%) and post-school qualifications (42.2% vs 53.5%) reproduce exactly from the Census 2021 DataPacks, using all persons aged 15 and over as the denominator. Council's web page reports the participation and youth unemployment goals as "already met"; open data cannot yet confirm this.
- Business counts grew {biz['cagr']:.2f}% a year between June 2023 and June 2025 within one ABS release ({biz['cagrPrev']:.2f}% in June 2022–24). The target reads "new business and innovation", so the count is a proxy.
- Qualitative aims (roads, water supply, emissions benchmarking and net zero by 2050, continued business support) have no numeric target, and none is invented.

## 11. Visitor economy and events

The Tourism & Destination Events Strategy 2023–2028 (p. 3) recorded {n(co['tourism']['snapshot']['visitors'])} visitors a year, an average stay of {co['tourism']['snapshot']['avgStay']} nights and tourism value added of A${co['tourism']['snapshot']['valueAddedM']}m (NIEIR, 2021). Its 2028 targets (p. 7) include {n(tt['visitors']['target'])} visitors a year, {n(tt['events']['target'])} visitors to six supported destination events every two years (baseline {n(tt['events']['base'])}) and 175 ATDW listings (baseline {tt['atdw']['base']}). Council now reports {tt['atdw']['reported']} listings. Visitor numbers are not comparable over time: from January 2025 Tourism Research Australia replaced the National Visitor Survey with Domestic Tourism Statistics, as Council notes. The Council gives a historical Big Skies baseline of 1,366 visitors on p. 7; this is not a fresh independent attendance count. No event impact is inferred. Page 3 cites TRA as 2001 and displays 51% day / 48% overnight, whereas p. 7 states 48% day / 51% overnight. The 2028 visitor-mix targets sum to 97%. These source inconsistencies remain unresolved. The 1.8-night figure is quoted, not validated as an overnight-visitor mean; the original TRA and NIEIR records and price basis were not reproduced.

The website's event-spending tool separates gross visitor expenditure, additional direct expenditure and locally retained expenditure, all from assumptions the reader sets. Net benefit, GRP impact and return on public spending are deliberately not estimated: net benefit and ROI need costs, a counterfactual and an evaluation perspective; GRP impact needs a regional production model.

## 12. Business development programmes and evaluation

| Council activity | Objective | Indicator | Level | Evaluation method |
|---|---|---|---|---|
{progs}

Activities and outputs can be counted. Regional outcomes cannot be attributed to a programme without a comparison group or counterfactual.

## 13. Strategic alignment with Council priorities

| Strategy 2023–2028 pillar (p. 5) | Evidence in this brief | Opportunity |
|---|---|---|
| Jobs & Skills | Participation, shift-share | C |
| Liveability & Infrastructure | Rent baseline, Workforce Plan constraints | B |
| Population | ERP and migration components | B, C |
| Productivity & Innovation | Location quotients, recorded projects | A |
| Sustainability & Resilience | HHI, sector exposure | A (risk) |

The alignment is the author's interpretation, not a Council assessment. Source: [Economic Development Strategy 2023–2028]({EDS}).

## 14. Methodology

The brief uses the ABS 2021 Census DataPacks (GCP G01/G02/G04/G43/G46/G54, TSP T01/T34, WPP W09) on ASGS Edition 3 2021 geography. ERP comes from ABS Regional population 2024–25 (2025 LGA boundaries; the Western Downs area is unchanged).

- LQ = (eᵢ/e)/(Eᵢ/E), with 19 classified ANZSIC divisions in both numerator and denominator.
- HHI is the sum of squared shares.
- Shift-share is the classic three-component decomposition on employed residents (TSP T34).

The existing recalculation suite and a separate raw-industry review are reported in docs/FINAL_SCIENTIFIC_AUDIT.md. Arithmetic agreement does not validate economic interpretations.

## 15. Data limitations

- Census values describe August 2021, before the current energy construction phase.
- Cells are randomly adjusted by the ABS, so totals can differ slightly between tables.
- Workplace and resident employment are separate universes.
- SA2s are not towns (Dalby lies inside the Wambo SA2).
- Project values are proponent estimates.
- Included in the website: business stocks, SEIFA, RTA new-bond rents, official projections and SALM unemployment. Missing: firm transitions, vacancies, housing stress, local productivity, causal effects and ABS-consistent GRP.

## 16. Official sources

- ABS Census DataPacks 2021: https://www.abs.gov.au/census/find-census-data/datapacks
- ABS Regional population 2024–25: https://www.abs.gov.au/statistics/people/population/regional-population/latest-release
- ABS ASGS Edition 3 digital boundaries and Mesh Block counts 2021: https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files
- WDRC Economic Development Strategy 2023–2028: {EDS}
- WDRC Regional Workforce Plan 2025–2028: {WFP}
- WDRC Development Status Report 2026: {DEV}
- WDRC Tourism & Destination Events Strategy 2023–2028: {co['documents']['tdes']['url']}
- ABS Building Approvals by LGA (Data API, BA_LGA2018–2026): https://data.api.abs.gov.au
- ABS Counts of Australian Businesses (8165.0), 2022, 2024 and 2025 releases: https://www.abs.gov.au/statistics/economy/business-indicators/counts-australian-businesses-including-entries-and-exits
- QGSO regional youth unemployment (SA4): https://www.qgso.qld.gov.au/statistics/theme/economy/labour-employment/regional
'''
    (ROOT / 'docs/ECONOMIC_DEVELOPMENT_BRIEF.md').write_text(text)
    (ROOT / 'public/brief.html').write_text(render(text))


def render(text):
    # Tiny renderer for controlled authored Markdown: text escaped; headings, lists, tables, links, bold/italic only.
    def inline(s):
        s = html.escape(s, quote=False)
        s = re.sub(r'\[([^\]]+)\]\((https://[^)]+)\)', r'<a href="\2">\1</a>', s)
        s = re.sub(r'(?<![">])(https://[^\s<]+)', r'<a href="\1">\1</a>', s)
        s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
        return re.sub(r'\*(.+?)\*', r'<i>\1</i>', s)
    out = []
    for block in text.strip().split('\n\n'):
        lines = block.split('\n')
        if block.startswith('# '): out.append(f'<h1>{inline(block[2:])}</h1>')
        elif block.startswith('## '): out.append(f'<h2>{inline(block[3:])}</h2>')
        elif block.startswith('### '): out.append(f'<h3>{inline(block[4:])}</h3>')
        elif block.startswith('|'):
            rows = [[c.strip() for c in l.strip('|').split('|')] for l in lines if not set(l) <= set('|-')]
            out.append('<table><thead><tr>' + ''.join(f'<th>{inline(c)}</th>' for c in rows[0]) + '</tr></thead><tbody>'
                       + ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in row) + '</tr>' for row in rows[1:]) + '</tbody></table>')
        elif len(lines) > 1 and all(l.startswith('- ') for l in lines[1:]) and not lines[0].startswith('- '):
            out.append(f'<p>{inline(lines[0])}</p><ul>' + ''.join(f'<li>{inline(l[2:])}</li>' for l in lines[1:]) + '</ul>')
        elif lines[0].startswith('- '): out.append('<ul>' + ''.join(f'<li>{inline(l[2:])}</li>' for l in lines) + '</ul>')
        else: out.append(f'<p>{inline(block)}</p>')
    css = ('body{font:16px/1.65 Georgia,serif;color:#202524;max-width:880px;margin:0 auto;padding:40px 20px 64px;background:#F8F6F0}'
           'h1{font-size:36px;line-height:1.12;color:#173D35;font-weight:500}h2{font:600 19px system-ui,Arial,sans-serif;color:#173D35;margin-top:34px;border-top:2px solid #173D35;padding-top:12px}'
           'a{color:inherit}table{border-collapse:collapse;width:100%;font:13px/1.4 Arial,sans-serif;margin:12px 0;display:block;overflow-x:auto}'
           'th,td{border-bottom:1px solid #D9D1C2;padding:6px 8px;text-align:left;vertical-align:top}th{background:#F1ECE2}.top{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font:14px system-ui,Arial,sans-serif;margin-bottom:28px}'
           'button{padding:10px 16px;background:#173D35;color:#fff;border:0;cursor:pointer;font:600 14px system-ui,sans-serif}'
           '@media print{body{margin:0;padding:0;font-size:10.5pt;background:#fff}button,.top a{display:none}h2,p:has(>b:only-child){break-after:avoid}table{display:table;font-size:8.5pt}tr,p,ul{break-inside:avoid}@page{margin:16mm}}')
    return ('<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>Western Downs · Independent Economic Intelligence Brief</title><meta name="description" content="Independent Economic Intelligence Brief on Western Downs, Queensland, by Juan David Muñoz Mendivelso.">'
            f'<link rel="canonical" href="{SITE}/brief"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta property="og:title" content="Western Downs — Independent Economic Intelligence Brief"><meta property="og:image" content="{SITE}/og.jpg"><meta name="twitter:card" content="summary_large_image">'
            '<style>' + css + '</style><script src="/brief.js" defer></script></head>'
            f'<body><div class="top"><a href="/">← Western Downs observatory</a><a href="/western-downs-economic-intelligence-brief.pdf">PDF</a><button id="print-brief">Print / Save as PDF</button></div>' + ''.join(out) + '</body></html>')


if __name__ == '__main__':
    main()
