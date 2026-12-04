"""Council strategy tracker: baseline → latest comparable observation → 2028 target.

Every baseline in data/metadata/council_strategy.json is checked against the text of the Council PDFs (fails closed if a
quoted figure is missing), re-derived from raw data where an open source exists, and paired with the latest observation
only when the definition, geography and provider match. Run after process_data.py and process_development.py.
"""
from pathlib import Path
import json, csv, io, zipfile, collections, math
import openpyxl
from pypdf import PdfReader
ROOT = Path(__file__).resolve().parents[1]; RAW = ROOT/'data/raw'; PROC = ROOT/'data/processed'
meta = json.loads((ROOT/'data/metadata/council_strategy.json').read_text())

# ── Text checks: every quoted figure must appear on the cited page ──
def pages(pdf): return [p.extract_text() or '' for p in PdfReader(str(RAW/pdf)).pages]
eds, tdes = pages('strategy.pdf'), pages('tourism-strategy.pdf')
squash = lambda s: ' '.join(s.split())
for t in meta['targets'] + meta['qualitative']:
    txt = squash(eds[t.get('page', 6) - 1])
    for k in t['check']: assert squash(k) in txt, (t['id'], k)
for k in meta['snapshot']['check']: assert k in squash(eds[2]), k
for k in meta['tourism']['check']: assert k in squash(tdes[2] + ' ' + tdes[6]), k

# ── Census 2021 (DataPacks) ──
def gcp(table, code, zipname):
    z = zipfile.ZipFile(RAW/zipname); n = next(x for x in z.namelist() if f'_{table}_' in x and x.endswith('.csv'))
    return next(r for r in csv.DictReader(io.TextIOWrapper(z.open(n))) if next(iter(r.values())) == code)
census = {}
for key, code, zp in [('wd', 'LGA37310', '2021_GCP_LGA_for_QLD_short-header.zip'), ('qld', '3', '2021_GCP_STE_for_QLD_short-header.zip')]:
    g46, g49 = gcp('G46B', code, zp), gcp('G49B', code, zp)
    p15 = int(g46['P_Tot_Tot']); lf = int(g46['P_Tot_LF_Tot'])
    stated = int(g49['P_Tot_Total']) - int(g49['P_Lev_Edu_NS_Total']) - int(g49['P_Lev_Edu_IDes_Total'])
    # Definitions that reproduce the strategy: denominators are all persons aged 15+, including "not stated".
    census[key] = {'p15': p15, 'lf': lf, 'participation': round(100 * lf / p15, 1), 'postschool': round(100 * stated / p15, 1), 'qualified': stated}
assert (census['wd']['participation'], census['qld']['participation']) == (59.6, 61.6)
assert (census['wd']['postschool'], census['qld']['postschool']) == (42.2, 53.5)

ind = {r['code']: r for r in json.loads((PROC/'indicators.json').read_text())}
wd, qld = ind['LGA37310'], ind['3']
wpp = {i['id']: i for i in wd['industries']}
erp = json.loads((PROC/'erp.json').read_text())['LGA37310']['series']

# ── ABS CABEE: business counts at 30 June, by release (later releases revise earlier years) ──
def cabee(file, sheets):
    wb = openpyxl.load_workbook(RAW/file, read_only=True); out = {}
    for year, sheet in sheets.items():
        row = next(r for r in wb[sheet].iter_rows(values_only=True) if r and 37310 in r and 'Total' in r)
        out[year] = [c for c in row if isinstance(c, (int, float))][-1]
    return out
releases = {'2022': cabee('cabee-816510-jun2018-jun2022.xlsx', {'2020': 'June 2020 a', '2021': 'June 2021 a', '2022': 'June 2022 a'}),
            '2024': cabee('cabee-8165DC10-jun2020-jun2024.xlsx', {'2022': 'Table 5', '2023': 'Table 3', '2024': 'Table 1'}),
            '2025': cabee('cabee-8165DC10-jun2021-jun2025.xlsx', {'2023': 'Table 3', '2024': 'Table 2', '2025': 'Table 1'})}
cagr = lambda a, b, n: 100 * ((b / a) ** (1 / n) - 1)

# ── ABS building approvals by LGA: value of residential building jobs, by financial year ending June ──
def ba_fy(file, work, scale):
    """Financial-year sums of a monthly BA series; later boundary vintages overwrite the months they revise."""
    months = {}
    for v in range(2018, 2027):
        for r in csv.DictReader(open(RAW/file.format(v))):
            if r['WORK_TYPE'] == work and r['OBS_VALUE']:
                months[r['TIME_PERIOD']] = float(r['OBS_VALUE']) * 10 ** int(r['UNIT_MULT']) / scale
    fy = collections.defaultdict(list)
    for m, v in months.items(): y, mo = map(int, m.split('-')); fy[y + (mo >= 7)].append(v)
    return {f'{y - 1}–{str(y)[2:]}': round(sum(v), 1) for y, v in sorted(fy.items()) if len(v) == 12}
approvals = ba_fy('abs-ba-lga{}-wd.csv', 'TOT', 1e6)  # A$ million, all residential work
assert approvals['2021–22'] == 21.5, approvals  # strategy baseline reproduced
# Value growth mixes price, dwelling numbers and alterations: keep new-work value and dwelling units beside it.
approvalsNew = ba_fy('abs-ba-lga{}-wd.csv', '1', 1e6)
approvalsUnits = {k: int(v) for k, v in ba_fy('abs-ba-units-lga{}-wd.csv', 'TOT', 1).items()}

# ── QGSO modelled youth unemployment, Darling Downs – Maranoa (12-month moving average, current vintage) ──
youth = [(r[0], float(r[5])) for r in csv.reader(open(RAW/'qgso-youth-unemployment-sa4.csv')) if len(r) > 5 and r[1] == 'Darling Downs - Maranoa' and r[5] not in ('', 'n.a.')]
youthLatest = youth[-1]

# ── DEWR SALM smoothed labour force (Western Downs), June quarters ──
salm = json.loads((PROC/'development.json').read_text())['salm']
lfq = dict(zip(salm['quarters'], salm['LGA37310']['labourForce']))
salmJune = {q[:4]: lfq[q] for q in salm['quarters'] if q.endswith('-06') and q >= '2016'}

# ── Target register ──
R = lambda v, d=1: round(v, d)
latestErp = max(erp); erpBase = 34360
reg = {
 'youth': dict(status='not-comparable', reproduced=None, latest={'value': R(youthLatest[1]), 'unit': '%', 'period': youthLatest[0], 'source': 'QGSO (ABS Regional Labour Force, modelled, 12-month moving average)'},
   trend=[[m, R(v)] for m, v in youth if m.startswith('Oct')], noteKey='youth'),
 'participation': dict(status='awaiting', reproduced={'value': census['wd']['participation'], 'qld': census['qld']['participation'], 'source': 'ABS Census 2021 G46B'}, latest=None, noteKey='census'),
 'postschool': dict(status='awaiting', reproduced={'value': census['wd']['postschool'], 'qld': census['qld']['postschool'], 'source': 'ABS Census 2021 G49B'}, latest=None,
   gap={'value': R(50 - census['wd']['postschool']), 'unit': 'pp', 'at': 'baseline'}, noteKey='census'),
 'health': dict(status='not-comparable', reproduced={'value': wpp['Q']['workplace'], 'source': 'ABS Census 2021 WPP, place of work (a different method from NIEIR)'}, latest=None, noteKey='nieir'),
 'vacancy': dict(status='unavailable', latest=None, noteKey='vacancy'),
 'approvals': dict(status='comparable', reproduced={'value': approvals['2021–22'], 'source': 'ABS Building Approvals by LGA, 2021–22, total residential incl. alterations'},
   latest={'value': approvals[max(approvals)], 'unit': 'A$m', 'period': max(approvals), 'source': 'ABS Building Approvals by LGA'}, trend=[[k, v] for k, v in approvals.items()],
   gap={'value': R(approvals[max(approvals)] - 40), 'unit': 'A$m', 'at': 'latest'}, noteKey='approvals'),
 'adii': dict(status='unavailable', latest=None, noteKey='adii'),
 'wellbeing': dict(status='unavailable', latest=None, noteKey='wellbeing'),
 'labourforce': dict(status='awaiting', reproduced={'value': census['wd']['lf'], 'source': 'ABS Census 2021 G46B (5 fewer than the strategy: cause of the difference not established)'}, latest=None,
   proxy={'name': 'DEWR SALM smoothed labour force (June quarters)', 'series': [[y, v] for y, v in salmJune.items()], 'cagr': R(cagr(salmJune['2021'], salmJune[max(salmJune)], int(max(salmJune)) - 2021)), 'from': '2021', 'to': max(salmJune)}, noteKey='salm'),
 'erp': dict(status='comparable', reproduced={'value': erp['2021'], 'source': 'ABS Regional population 2024–25 (2021 revised)'},
   latest={'value': erp[latestErp], 'unit': '', 'period': f'June {latestErp}, preliminary', 'source': 'ABS Regional population 2024–25'}, trend=[[y, erp[y]] for y in sorted(erp) if y >= '2016'],
   cagr=R(cagr(erp['2021'], erp[latestErp], int(latestErp) - 2021), 2), path={'value': round(erpBase * 1.02 ** (int(latestErp) - 2021)), 'year': latestErp},
   gap={'value': round(erp[latestErp] - erpBase * 1.02 ** (int(latestErp) - 2021)), 'unit': 'persons', 'at': 'latest vs 2% path'}, noteKey='erp'),
 'grp': dict(status='unavailable', latest=None, noteKey='grp'),
 'business': dict(status='proxy', reproduced={'value': releases['2022']['2021'], 'source': 'ABS CABEE, June 2021 (2022 release)'},
   latest={'value': releases['2025']['2025'], 'unit': '', 'period': 'June 2025', 'source': 'ABS CABEE (2025 release)'}, releases=releases,
   cagr=R(cagr(releases['2025']['2023'], releases['2025']['2025'], 2), 2), cagrPrev=R(cagr(releases['2024']['2022'], releases['2024']['2024'], 2), 2), noteKey='business'),
 'lq': dict(status='not-comparable', reproduced=None, latest=None, noteKey='lq'),
 'cpf': dict(status='council', latest=None, noteKey='cpf'),
}
rep = collections.defaultdict(list)
for c in meta['councilReported']: rep[c['target']].append(c)
targets = [t | reg[t['id']] | {'councilReported': rep.get(t['id'], [])} for t in meta['targets']]
for t in targets: t.pop('check')

# ── Baseline reconciliation (strategy snapshot vs open data) ──
s = meta['snapshot']; jobs = sum(i['workplace'] for i in wd['industries'])
qshare = {i['id']: i['workplace'] / sum(x['workplace'] for x in qld['industries']) for i in qld['industries']}
reconciliation = {
 'headline': [
  {'id': 'erp', 'strategy': s['erp'], 'open': erp['2021'], 'openSource': 'ABS ERP 30 June 2021 (current vintage)', 'verdict': 'revised'},
  {'id': 'businesses', 'strategy': s['businesses'], 'open': releases['2022']['2021'], 'openSource': 'ABS CABEE June 2021 (2022 release)', 'verdict': 'revised'},
  {'id': 'labourforce', 'strategy': 15846, 'open': census['wd']['lf'], 'openSource': 'ABS Census 2021 G46B', 'verdict': 'perturbation'},
  {'id': 'localJobs', 'strategy': s['localJobs'], 'open': wd['workplaceTotal'], 'openSource': 'ABS Census 2021 WPP (place of work)', 'verdict': 'method'},
  {'id': 'employedResidents', 'strategy': s['employedResidents'], 'open': wd['employed'], 'openSource': 'ABS Census 2021 G46 (place of usual residence)', 'verdict': 'method'},
  {'id': 'grp', 'strategy': s['grpBn'], 'open': None, 'openSource': 'No open LGA series (ABS does not publish GRP for LGAs)', 'verdict': 'unavailable'}],
 'industries': [{'id': x['id'], 'strategyJobs': x['jobs'], 'strategyShare': x['share'], 'censusJobs': wpp[x['id']]['workplace'], 'censusShare': R(100 * wpp[x['id']]['workplace'] / jobs),
   'strategyLQ': s['lq'][x['id']], 'censusLQ': R(wpp[x['id']]['workplaceLQ'], 2), 'residentLQ': R(wpp[x['id']]['residentLQ'], 2), 'qldShare': R(100 * qshare[x['id']], 2),
   'impliedBenchmark': R(x['share'] / s['lq'][x['id']], 2)} for x in s['industries']],
}

# ── Challenges: what can be measured with audited open data, and what cannot ──
dev = json.loads((PROC/'development.json').read_text())
rents = dev['rents']; rq = rents['quarters']; rw = rents['LGA37310']['All dwellings']
challenges = {'netInflow': wd['workplaceTotal'] - wd['employed'], 'jobs': wd['workplaceTotal'], 'employed': wd['employed'], 'healthLQ': R(wpp['Q']['workplaceLQ'], 2),
  'rent': rw[-1], 'rentQ': rq[-1], 'approvalsLatest': approvals[max(approvals)], 'postschool': census['wd']['postschool'], 'postschoolQ': census['qld']['postschool'],
  'hhi': R(wd['workplaceHHI'], 3), 'hhiQ': R(qld['workplaceHHI'], 3)}

out = {k: meta[k] for k in ['documents', 'vision', 'pillars', 'principles', 'qualitative', 'tourism', 'places', 'events', 'programmes', 'partners', 'notFound']}
out |= {'targets': targets, 'reconciliation': reconciliation, 'challenges': challenges, 'census': census, 'approvals': approvals, 'approvalsNew': approvalsNew, 'approvalsUnits': approvalsUnits}
(PROC/'strategy-tracker.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))

with (ROOT/'docs/STRATEGIC_TARGET_REGISTER.csv').open('w', newline='') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(['id', 'pillar', 'indicator', 'strategy_baseline', 'strategy_provider', 'strategy_page', 'baseline_reproduced', 'reproduced_source', 'target_2028', 'latest_observation', 'latest_period', 'latest_source', 'gap', 'comparability', 'council_reported'])
    for t in targets:
        rp, lt, gp = t.get('reproduced') or {}, t.get('latest') or {}, t.get('gap') or {}
        w.writerow([t['id'], t['pillar'], t['en'], t['baselineEn'], t['provider'], t['page'], rp.get('value', ''), rp.get('source', ''), t['targetEn'], lt.get('value', ''), lt.get('period', ''), lt.get('source', ''),
                    f"{gp['value']} {gp['unit']} ({gp['at']})" if gp else '', t['status'], ' | '.join(c['quote'] for c in t['councilReported'])])
print('Strategy tracker:', len(targets), 'targets;', 'approvals', approvals, '; ERP CAGR', reg['erp']['cagr'], '; business CAGR', reg['business']['cagr'], '; youth', youthLatest)
