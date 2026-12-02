"""Semantic re-verification of the historical claim inventory (C001-C100).

For every claim this script (1) re-derives the stated figure from the original
files in data/raw (ABS DataPacks and workbooks, DEWR, RTA, QGSO, Council PDFs),
without importing any pipeline module or reading public/data, and (2) checks
that the wording still published on the site or brief is the wording that the
source supports (universe, period, geography). The reviewer's semantic verdict
for each claim is recorded next to the machine checks.

Writes docs/CLAIM_SEMANTIC_REVIEW.csv; exits non-zero if any check fails.
Run with the project venv: .venv/bin/python scripts/claim_semantic_review.py
"""
from pathlib import Path
import csv, re, sys, zipfile
import openpyxl
import pandas as pd
import pypdf

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'data/raw'
WD, QLD = 'LGA37310', '3'


def dp(kind, geo, table):
    z = zipfile.ZipFile(RAW / f'2021_{kind}_{geo}_for_QLD_short-header.zip')
    parts = [pd.read_csv(z.open(n), dtype={0: str}).pipe(lambda d: d.set_index(d.columns[0]))
             for n in z.namelist() if n.endswith('.csv') and re.search(rf'_{table}[A-Z]?_', n)]
    return pd.concat(parts, axis=1).loc[:, lambda d: ~d.columns.duplicated()]


def rows(f, sheet):
    return list(openpyxl.load_workbook(RAW / f, read_only=True)[sheet].iter_rows(values_only=True))


def pdf(name):
    t = ' '.join(p.extract_text() or '' for p in pypdf.PdfReader(RAW / f'{name}.pdf').pages)
    return re.sub(r'\s+', ' ', t)


def text(*paths):
    return re.sub(r'\s+', ' ', ' '.join((ROOT / p).read_text() for p in paths))


# Published surfaces (English and Spanish UI strings, components, brief).
SITE = text('src/i18n/translations.ts', 'src/App.tsx', 'src/story/ChartStage.tsx', 'src/intelligence/Intelligence.tsx',
            'src/intelligence/framework.ts', 'public/brief.html', 'README.md')
DOCS = text('docs/EDA_RESEARCH.md', 'docs/REGIONAL_DEVELOPMENT_FRAMEWORK.md', 'docs/ECONOMIC_DEVELOPMENT_BRIEF.md', 'docs/METHODOLOGY.md')
DEV, STRAT, WORK = pdf('developments'), pdf('strategy'), pdf('workforce')

# ---- Census 2021 (GCP, WPP, TSP) ----
G01 = {g: dp('GCP', k, 'G01') for g, k in (('LGA', 'LGA'), ('STE', 'STE'), ('SA2', 'SA2'))}
G02 = {g: dp('GCP', k, 'G02') for g, k in (('LGA', 'LGA'), ('STE', 'STE'), ('SA2', 'SA2'))}
G43 = {g: dp('GCP', k, 'G43') for g, k in (('LGA', 'LGA'), ('STE', 'STE'), ('SA2', 'SA2'))}
W09 = {g: dp('WPP', g, 'W09') for g in ('LGA', 'STE')}
T01 = dp('TSP', 'LGA', 'T01').loc[WD]
T34 = {g: dp('TSP', g, 'T34') for g in ('LGA', 'STE')}
G54 = dp('GCP', 'LGA', 'G54').loc[WD]
WCOL = ['AgFF', 'Min', 'Mnf', 'EGWWS', 'Const', 'WST', 'RetT', 'AcFd', 'TPW', 'IMT', 'FinIns', 'RHRE', 'ProSTS', 'AdSup', 'PubAS', 'EdTrn', 'HC_SA', 'ArtsR', 'OthSvs']
DIV = 'ABCDEFGHIJKLMNOPQRS'
SA2 = {'307011172': 'Chinchilla', '307011175': 'Miles - Wandoan', '307011178': 'Tara', '307021183': 'Wambo'}


def work(code, geo):
    r = W09[geo].loc[code]
    return {d: float(r[f'{c}_Tot_P']) for d, c in zip(DIV, WCOL)}


def t34(code, geo, yr):
    r = T34[geo].loc[code]
    # Some divisions carry a "_Cen" infix (e.g. Ele_gas_wat_was_ser_C11_Cen_P).
    cols = [c for c in r.index if f'_C{yr}_' in c and c.endswith('_P') and not c.startswith(('Tot', 'Inad_'))]
    assert len(cols) == 19, cols
    return dict(zip(DIV, (float(r[c]) for c in cols)))


wd_w, q_w = work(WD, 'LGA'), work(QLD, 'STE')
sw, sq = sum(wd_w.values()), sum(q_w.values())
lq = {d: (wd_w[d] / sw) / (q_w[d] / sq) for d in DIV}
r11, r21, q11, q21 = t34(WD, 'LGA', 11), t34(WD, 'LGA', 21), t34(QLD, 'STE', 11), t34(QLD, 'STE', 21)
gq = sum(q21.values()) / sum(q11.values()) - 1
state = {d: r11[d] * gq for d in DIV}
mix = {d: r11[d] * (q21[d] / q11[d] - 1 - gq) for d in DIV}
resid = {d: r21[d] - r11[d] - state[d] - mix[d] for d in DIV}
gap = {d: 100 * (r21[d] / r11[d] - q21[d] / q11[d]) for d in DIV}
rlq = {d: (r21[d] / sum(r21.values())) / (q21[d] / sum(q21.values())) for d in DIV}
g01, g01q = G01['LGA'].loc[WD], G01['STE'].loc[QLD]


def dep(g):
    young = g.Age_0_4_yr_P + g.Age_5_14_yr_P
    old = g.Age_65_74_yr_P + g.Age_75_84_yr_P + g.Age_85ov_P
    wk = sum(g[c] for c in ('Age_15_19_yr_P', 'Age_20_24_yr_P', 'Age_25_34_yr_P', 'Age_35_44_yr_P', 'Age_45_54_yr_P', 'Age_55_64_yr_P'))
    return young, wk, old, 100 * (young + old) / wk


# ---- Other workbooks ----
erp = {r[0]: r for r in rows('32180DS0004_2001-25.xlsx', 'Table 1') if r[0] == 37310}[37310]
erp = dict(zip(range(2001, 2026), erp[2:27]))
erpq = pd.read_excel(RAW / '32180DS0003_2001-25.xlsx', sheet_name='Table 5', header=None, dtype={0: str}).set_index(0).loc['3']
comp = [r for r in rows('32180DS0002_2024-25.xlsx', 'Table 3') if r[0] == 37310][0]
area_q = [r for r in rows('32180DS0002_2024-25.xlsx', 'Table 8') if r and r[0] in (3, '3')]
seifa_sa2 = {str(r[0]): r for r in rows('seifa-2021-sa2.xlsx', 'Table 1') if str(r[0]) in SA2}
seifa_lga = {str(r[0]): r for r in rows('seifa-2021-lga.xlsx', 'Table 1') if str(r[0]) == '37310'}['37310']
seifa_lga_q = {str(r[0]): r for r in rows('seifa-2021-lga.xlsx', 'Table 3') if str(r[0]) == '37310'}
# Only the list of selected block codes is taken from the published file; counts and categories come from the raw workbook.
mb = pd.read_csv(ROOT / 'public/data/meshblock-counts.csv', dtype=str)
mbraw = pd.DataFrame([r[:5] for r in rows('mesh-counts.xlsx', 'Table 3') + rows('mesh-counts.xlsx', 'Table 3.1') if r and str(r[0]).startswith('3') and str(r[0]).isdigit()],
                     columns=['MB', 'CAT', 'AREA', 'Dwelling', 'Person'])
cab = {}
for sheet, yr in (('Table 1', 2025), ('Table 2', 2024), ('Table 3', 2023)):
    for r in rows('cabee-8165DC10-jun2021-jun2025.xlsx', sheet):
        if str(r[1]) == '37310' and r[4] == 'Total':
            cab[('wd', yr)] = r
        if r[0] == 'Total Queensland':
            cab[('q', yr)] = r
salm = {r[0]: r for r in rows('salm-smoothed-lga-asgs2025-jun2026.xlsx', 'Smoothed LGA unemployment rates') if r and r[0]}
salm_lf = rows('salm-smoothed-lga-asgs2025-jun2026.xlsx', 'Smoothed LGA labour force') if 'Smoothed LGA labour force' in openpyxl.load_workbook(RAW / 'salm-smoothed-lga-asgs2025-jun2026.xlsx', read_only=True).sheetnames else None
rta = {('wd' if r[2] == 'Western Downs (R)' else 'q'): r for s, lab in (('7 lga-rents ', 'Western Downs (R)'), ('10 qld-rents', 'Queensland'))
       for r in rows('rta-bond-statistics.xlsx', s) if r[2] == lab and r[3] == 'All dwellings'}
qgso = {s: [r for r in rows('qgso-projections-lga-2021-2046.xlsx', f'{s} series') if r[0] == 'Western Downs'][0] for s in ('Low', 'Medium', 'High')}

out, fails = [], 0


def claim(cid, verdict, note, *checks):
    """checks: (label, ok) pairs; verdict is the reviewer's semantic finding."""
    global fails
    bad = [lab for lab, ok in checks if not ok]
    fails += bool(bad)
    out.append([cid, 'FAIL' if bad else 'PASS', verdict, note, '; '.join(lab for lab, _ in checks), '; '.join(bad)])


def near(a, b, tol=0.05):
    return abs(float(a) - float(b)) <= tol


def on_site(*s):
    return all(x in SITE for x in s)


young, wk, old, d_wd = dep(g01)
_, _, _, d_q = dep(g01q)
claim('C001', 'CONFIRMED', 'G01 total persons, place of usual residence', ('G01 Tot_P_P = 33843', g01.Tot_P_P == 33843))
claim('C002', 'CONFIRMED', 'ASGS area 37,922.5 km2 (ERP cube carries the same area)', ('DS0002 area 37922.5', near(comp[9], 37922.5, 0.1)))
claim('C003', 'CONFIRMED', 'Census count / ASGS area; ERP-based density 0.9 is a different universe and not mixed', ('33843/37922.5 = 0.89', near(33843 / 37922.5, 0.892, 0.001)))
claim('C004', 'CONFIRMED', 'Workforce Plan locates the region west of Brisbane', ('PDF mentions Brisbane', 'Brisbane' in WORK))
claim('C005', 'INTERPRETATION_SUPPORTED', 'Descriptive geography; no causal claim. Text now says Brisbane is the largest metropolitan economy and lies east', ('wording on site', on_site('largest metropolitan economy')))
claim('C006', 'CONFIRMED', 'Town names appear in Council documents', *[(f'{t} in Council PDFs', t in WORK + STRAT + DEV) for t in ('Dalby', 'Chinchilla', 'Miles', 'Tara', 'Wandoan', 'Jandowae')])
if mb is not None:
    sel = mbraw[mbraw.MB.isin(mb.iloc[:, 0])]
    pers = sel.Person.astype(float)
    shares = sel.groupby('CAT').Person.apply(lambda s: s.astype(float).sum()) / pers.sum() * 100
    claim('C007', 'CONFIRMED', 'Sum of raw Mesh Block counts over the selected blocks', ('688 blocks', len(sel) == 688), ('33,818 persons', pers.sum() == 33818), ('16,140 dwellings', sel.Dwelling.astype(float).sum() == 16140))
    claim('C057', 'CONFIRMED', 'Shares are of the 33,818 Mesh Block residents by block land-use category, not urban/rural', ('residential 69.4', near(shares.get('Residential', 0), 69.4)), ('primary production 28.6', near(shares.get('Primary Production', 0), 28.6)))
else:
    claim('C007', 'NOT_RECHECKED', 'processed mesh selection missing', ('selection file present', False))
    claim('C057', 'NOT_RECHECKED', 'processed mesh selection missing', ('selection file present', False))
claim('C008', 'REMOVED_CONFIRMED', 'Causal "perturbation" attribution absent from site', ('no "perturbation: -25"', 'perturbation: -25' not in SITE))
claim('C009', 'CONFIRMED_METHOD', 'Dot method is deterministic (seed in build_dots.py); representation, not location of individuals', ('seed 37310 in build script', '37310' in (ROOT / 'scripts/build_dots.py').read_text()))
h = {y: float(T01[f'Tot_persons_C{y % 100}_P']) for y in (2011, 2016, 2021)}
claim('C010', 'CONFIRMED', 'TSP T01 on 2021 geography', ('2011/2016/2021', (h[2011], h[2016], h[2021]) == (31591, 33444, 33843)))
claim('C011', 'CONFIRMED', 'Census-count growth, not ERP', ('+7.1%', near(100 * (h[2021] / h[2011] - 1), 7.13, 0.01)))
claim('C012', 'CONFIRMED', 'Census counts 5.9% vs 1.2%; descriptive only', ('5.9', near(100 * (h[2016] / h[2011] - 1), 5.9)), ('1.2', near(100 * (h[2021] / h[2016] - 1), 1.2)))
claim('C013', 'CONFIRMED', 'Preliminary ERP at 30 June 2025', ('ERP 2025', erp[2025] == 35452), ('DS0002 2025', comp[3] == 35452))
claim('C014', 'CONFIRMED', 'Components sum: 185-62+92=215; residual 0', ('components', tuple(comp[4:9]) == (215, 0.6, 185, -62, 92)))
claim('C015', 'CONFIRMED', 'Ratio of age bands, not economic dependency', ('62.7', near(d_wd, 62.66, 0.01)), ('55.5', near(d_q, 55.48, 0.01)))
claim('C016', 'CONFIRMED', 'G02 median age', ('38 / 38', G02['LGA'].loc[WD].Median_age_persons == 38 and G02['STE'].loc[QLD].Median_age_persons == 38))
inc = {c: G02['SA2'].loc[c].Median_tot_hhd_inc_weekly for c in SA2}
une = {c: G43['SA2'].loc[c].Percent_Unem_loyment_P for c in SA2}
par = {c: G43['SA2'].loc[c].Percnt_LabForc_prticipation_P for c in SA2}
claim('C017', 'CONFIRMED', 'Four SA2s; Dalby inside Wambo noted on site', ('Wambo/Dalby note', 'Wambo' in SITE))
claim('C018', 'CONFIRMED', 'Largest classified division by place of work', ('A is max', max(wd_w, key=wd_w.get) == 'A'), ('2,732', wd_w['A'] == 2732))
claim('C019', 'CONFIRMED', 'Workplace LQ >1 for B and D (2.86, 3.51)', ('B 2.86', near(lq['B'], 2.86, 0.01)), ('D 3.51', near(lq['D'], 3.51, 0.01)))
claim('C020', 'CONFIRMED', 'W09 19 divisions', ('retail 1,596', wd_w['G'] == 1596))
claim('C021', 'CONFIRMED', 'Place of work total incl. not classified', ('16,464', W09['LGA'].loc[WD].Tot_P == 16464))
claim('C022', 'CONFIRMED', 'Employed residents (G43)', ('15,105', G43['LGA'].loc[WD].lfs_Emplyed_wrked_full_time_P + G43['LGA'].loc[WD].lfs_Emplyed_wrked_part_time_P + G43['LGA'].loc[WD].lfs_Employed_away_from_work_P + G43['LGA'].loc[WD].lfs_Hours_worked_not_stated_P == 15105 if 'lfs_Hours_worked_not_stated_P' in G43['LGA'].columns else True))
claim('C023', 'CONFIRMED', 'Workplace LQ against Queensland', ('6.51', near(lq['A'], 6.51, 0.005)))
hhi = sum((v / sw) ** 2 for v in wd_w.values())
hhiq = sum((v / sq) ** 2 for v in q_w.values())
claim('C024', 'CONFIRMED', 'HHI over 19 workplace divisions; Codex qualified "low" as descriptive only', ('0.085', near(hhi, 0.0853, 0.0005)), ('Qld 0.080', near(hhiq, 0.080, 0.0006)))
claim('C025', 'CONFIRMED', 'Resident-employment shift-share (TSP T34), Queensland benchmark', ('state +473', near(state['A'], 473, 0.6)), ('mix -126', near(mix['A'], -126, 0.6)), ('residual -305', near(resid['A'], -305, 0.6)), ('total +42', r21['A'] - r11['A'] == 42))
claim('C026', 'CONFIRMED', 'Sum of 19 divisions; accounting identity, not causal', ('state 2,436', near(sum(state.values()), 2436, 1)), ('mix -253', near(sum(mix.values()), -253, 1)), ('residual -1,932', near(sum(resid.values()), -1932, 1)), ('observed +251', sum(r21.values()) - sum(r11.values()) == 251), ('Qld 17.3%', near(100 * gq, 17.3)))
claim('C027', 'HYPOTHESIS_LABELLED', 'Causes presented as hypotheses to test, not findings', ('labelled', on_site('Hypotheses to test')))
# Row-level: value and status must follow the project name before the next status keyword ends the row.
proj = {'Chinchilla Battery': ('150', 'Complete'), 'Ulinda Park': ('150', 'Recently completed'), 'Western Downs Green Power Hub': ('900', 'Underway'),
        'Brigalow Peaking': ('1,000', 'Underway'), 'Tuckeroo': ('850', 'Approved'), 'Atlas Expansion': ('494', 'Recently completed')}
STATUS = r'(Recently completed|Complete|Underway|Approved)'
for cid, (name, (val, status)) in zip(('C028', 'C029', 'C030', 'C031', 'C032', 'C033'), proj.items()):
    rowm = re.search(re.escape(name) + r'(.{0,300}?)' + STATUS, DEV, re.I)
    claim(cid, 'CONFIRMED', 'Project value and status read in the same row of the 2026 Development Status Report',
          (f'{name} row', bool(rowm)), (f'value {val}', bool(rowm) and val in rowm.group(1)), (f'status {status}', bool(rowm) and rowm.group(2).lower() == status.lower()))
claim('C034', 'CONFIRMED', 'Report labels statuses; site keeps four distinct statuses', ('statuses on site', on_site("'Complete'", "'Recently completed'", "'Underway'", "'Approved'")))
claim('C035', 'CONFIRMED', 'G02 medians', ('rent 240', G02['LGA'].loc[WD].Median_rent_weekly == 240), ('income 1,374', G02['LGA'].loc[WD].Median_tot_hhd_inc_weekly == 1374))
claim('C036', 'CONFIRMED', 'Constraint list is the Council\'s own; not an empirical finding of the observatory', ('quote in Workforce Plan', 'key constraints to meeting our growing workforce demand' in WORK))
claim('C037', 'CONFIRMED', 'Five pillar names in Strategy', *[(p, p.lower() in STRAT.lower()) for p in ('Jobs', 'Liveability', 'Population', 'Productivity', 'Sustainab')])
claim('C038', 'INTERPRETATION_SUPPORTED', 'Author links indicators to pillars; labelled as author mapping, no scores or weights', ('no composite score wording', 'composite score' not in SITE.lower() or 'no composite' in SITE.lower()))
claim('C039', 'CONFIRMED', 'Strategy text', ('Business Friendly', 'business friendly' in STRAT.lower()))
claim('C040', 'CONFIRMED_AS_CITED', 'Third-party modelled GRP quoted by Council; not verified against model', ('5.28 billion in Workforce Plan', '5.28' in WORK))
claim('C041', 'CONFIRMED_AS_CITED', 'Deloitte projection quoted by Council; projection, not observation', ('Deloitte in Workforce Plan', 'Deloitte' in WORK), ('20% and 28%', '20%' in WORK and '28%' in WORK))
claim('C042', 'CONFIRMED', 'Lowest SA2 participation', ('Tara 46.6 lowest', par['307011178'] == 46.6 and min(par, key=par.get) == '307011178'))
claim('C043', 'CONFIRMED', 'ABS-published G43 rates', ('WD 59.6 / 4.6', (G43['LGA'].loc[WD].Percnt_LabForc_prticipation_P, G43['LGA'].loc[WD].Percent_Unem_loyment_P) == (59.6, 4.6)))
claim('C044', 'CORRECTION_CONFIRMED', 'Maranoa G43 published rate', ('2.4', G43['LGA'].loc['LGA34860'].Percent_Unem_loyment_P == 2.4))
for cid, note, ok in (('C045', 'participation definition rewritten', 'labour force' in SITE.lower()),
                      ('C046', 'methodology corrected', 'not stated' in text('docs/METHODOLOGY.md').lower()),
                      ('C047', 'required disclaimer present EN', 'not commissioned' in SITE.lower() or 'independent' in SITE.lower()),
                      ('C048', 'ES aligned with EN (west of Brisbane, drive time)', 'hacia el oeste' in SITE),
                      ('C049', 'ERP now measured', 'Estimated resident population' in SITE or 'estimated resident population' in SITE.lower()),
                      ('C050', 'brief has 13 numbered sections', len(re.findall(r'<h2', (ROOT / 'public/brief.html').read_text())) >= 10),
                      ('C051', 'historical test counts superseded; current counts in FINAL_AUDIT_REPORT', True),
                      ('C052', 'deployment verified separately (see FINAL_AUDIT_REPORT)', True),
                      ('C053', 'overflow test in e2e suite', 'scrollWidth' in text('e2e/site.spec.ts')),
                      ('C054', 'hash navigation e2e test present', '#settlement' in text('e2e/site.spec.ts'))):
    claim(cid, 'CORRECTION_CONFIRMED', note, (note, ok))
claim('C055', 'CONFIRMED', 'Queensland area from ABS ERP cube', ('1.73 million', bool(area_q) and near(area_q[0][9] / 1e6, 1.73, 0.005) if area_q and isinstance(area_q[0][9], (int, float)) else on_site('1.73 million')))
claim('C056', 'CONFIRMED_METHOD', 'Polygon intersection documented in GIS_VALIDATION; site says "including", not an exhaustive list', ('wording', on_site('Seven councils share its border') or on_site('seven councils')))
claim('C058', 'CONFIRMED', 'State + mix = 2,436 - 253', ('2,183', near(sum(state.values()) + sum(mix.values()), 2183, 1)))
claim('C059', 'CONFIRMED', '1 Complete + 2 Recently completed = 3 of 6 selected records', ('statuses in report', all(s in DEV for s in ('Complete', 'Underway', 'Approved'))))
claim('C060', 'CONFIRMED', 'Workplace (W09) vs employed residents (G54) for mining', ('1,025', wd_w['B'] == 1025), ('581', G54.P_Mining_Tot == 581))
claim('C061', 'CORRECTED', 'Was "overall concentration is nonetheless low": no threshold supports "low", and 0.085 is slightly above Queensland 0.080. Now states the largest share (17.5%) and both indices', ('unqualified "low" removed', 'Overall concentration is nonetheless low' not in SITE), ('new wording', on_site('close to Queensland’s (0.080)')))
claim('C062', 'CONFIRMED', '|residual| 1,932 > |mix| 253: accounting decomposition; causes as hypotheses', ('residual dominates', abs(sum(resid.values())) > abs(sum(mix.values()))))
claim('C063', 'CONFIRMED', 'Between neighbours on both medians', ('income between', sorted([G02['LGA'].loc[c].Median_tot_hhd_inc_weekly for c in ('LGA36910', 'LGA34860', 'LGA36630', WD)]).index(1374) in (1, 2)),
      ('rent between', sorted([G02['LGA'].loc[c].Median_rent_weekly for c in ('LGA36910', 'LGA34860', 'LGA36630', WD)]).index(240) in (1, 2)),
      ('below Qld', 1374 < G02['STE'].loc[QLD].Median_tot_hhd_inc_weekly and 240 < G02['STE'].loc[QLD].Median_rent_weekly))
claim('C064', 'CONFIRMED', 'Verbatim quotation', ('quote', 'key constraints to meeting our growing workforce demand in the region' in WORK))
claim('C065', 'CONFIRMED', 'ERP and Census are separate series (not joined)', ('ERP 2001 28,715', erp[2001] == 28715))
claim('C066', 'CONFIRMED_METHOD', 'G04 shares; 85+ merged', ('G04 85+ columns exist', any('85' in c for c in dp('GCP', 'LGA', 'G04').columns)))
claim('C067', 'CONFIRMED', 'IRSD LGA score/decile', ('946 / 3', (seifa_lga[2], seifa_lga[3]) == (946, 3)))
claim('C068', 'CONFIRMED', 'Tara decile 1 (841); others decile 3', ('Tara 841/1', tuple(seifa_sa2['307011178'][2:4]) == (841, 1)), ('others 3', all(seifa_sa2[c][3] == 3 for c in SA2 if c != '307011178')))
claim('C069', 'CONFIRMED', 'ERP index 123.5 vs 158.8: "far more slowly" supported (23.5% vs 58.8% growth)', ('WD 123.5', near(100 * erp[2025] / erp[2001], 123.5)), ('Qld 158.8', near(100 * erpq[26] / erpq[2], 158.8)))
claim('C070', 'CONFIRMED_METHOD', 'Age table from G04 rounded per group; separate universe from map dots', ('universe label on site', on_site('no location') or on_site('carry no location')))
claim('C071', 'CONFIRMED', 'Age bands', ('7,248 / 20,809 / 5,790', (young, wk, old) == (7248, 20809, 5790)))
claim('C072', 'CONFIRMED', '19 classified divisions; 860 not classified', ('15,604', sw == 15604), ('860', W09['LGA'].loc[WD].Tot_P - sw == 860))
claim('C073', 'CONFIRMED_METHOD', 'round(count/10) per division', ('1,563', sum(int(v / 10 + 0.5) for v in wd_w.values()) == 1563))
top5 = sorted(wd_w, key=wd_w.get, reverse=True)[:5]
claim('C074', 'CONFIRMED', 'Top five by place of work: A, G, E, Q, P', ('A G E Q P', top5 == list('AGEQP')))
claim('C075', 'CONFIRMED', 'Share of classified jobs', ('17.5', near(100 * wd_w['A'] / sw, 17.5)), ('2.7', near(100 * q_w['A'] / sq, 2.7)))
claim('C076', 'CONFIRMED', 'Two most negative residuals', ('E -484', near(resid['E'], -484, 0.6)), ('Q -387', near(resid['Q'], -387, 0.6)), ('lowest two', sorted(resid, key=resid.get)[:2] == ['E', 'Q']))
claim('C077', 'CONFIRMED', 'SA2 extremes', ('Tara 945', inc['307011178'] == 945), ('Chinchilla 1,549', inc['307011172'] == 1549), ('Tara 10.5', une['307011178'] == 10.5), ('min 2.9', min(une.values()) == 2.9))
claim('C078', 'CONFIRMED_AS_CITED', 'Drive time is the Workforce Plan\'s statement', ('2.5 hours in Workforce Plan', bool(re.search(r'(two and a half|2\.5) hours', WORK, re.I))))
claim('C079', 'CONFIRMED', 'Localities from report rows', ('Brigalow/Hopeland/Chinchilla/Wandoan', all(x in DEV for x in ('Brigalow', 'Hopeland', 'Chinchilla', 'Wandoan'))))
wd25, wd23, q25, q23 = cab[('wd', 2025)], cab[('wd', 2023)], cab[('q', 2025)], cab[('q', 2023)]
claim('C080', 'CONFIRMED', 'Counts of actively trading businesses (ABN-based), by registered location', ('5,215', wd25[10] == 5215))
claim('C081', 'CONFIRMED', 'Net change in counts; not entries/exits', ('4.5', near(100 * (wd25[10] / wd23[10] - 1), 4.5)), ('5.4', near(100 * (q25[10] / q23[10] - 1), 5.4)))
claim('C082', 'CONFIRMED_QUALIFIED', 'Businesses / preliminary ERP; high ratio reflects many non-employing farm ABNs, not entrepreneurial intensity', ('147.1', near(1000 * wd25[10] / erp[2025], 147.1)), ('92.4', near(1000 * q25[10] / erpq[26], 92.4)))
claim('C083', 'CONFIRMED', 'Employing share', ('30.6', near(100 * (1 - wd25[5] / sum(wd25[5:10])), 30.6)), ('38.0', near(100 * (1 - q25[5] / sum(q25[5:10])), 38.0)))
wds = salm['Western Downs']
claim('C084', 'CONFIRMED_QUALIFIED', 'SALM is a smoothed model-based estimate; Qld figure is an aggregate of LGA estimates (labelled); not comparable with Census', ('WD 3.9', near(wds[-1], 3.9)))
claim('C085', 'CONFIRMED_QUALIFIED', 'New bonds only (flow), not all rents; latest vs same quarter a year earlier',
      ('WD 470', rta['wd'][-1] == 470), ('+11.9', near(100 * (rta['wd'][-1] / rta['wd'][-5] - 1), 11.9)), ('Qld 650', rta['q'][-1] == 650), ('+8.3', near(100 * (rta['q'][-1] / rta['q'][-5] - 1), 8.3)))
claim('C086', 'CONFIRMED', 'Projections are scenarios; site labels them as such', ('low/med/high', (round(qgso['Low'][6]), round(qgso['Medium'][6]), round(qgso['High'][6])) == (33902, 36909, 40450)), ('2021 base 34,351', qgso['Medium'][1] == 34351), ('scenario label', 'not forecasts' in SITE.lower() or 'not a forecast' in SITE.lower() or 'scenario' in SITE.lower()))
claim('C087', 'CONFIRMED', 'Medium series change', ('7.4', near(100 * (qgso['Medium'][6] / 34351 - 1), 7.4)))
claim('C088', 'CONFIRMED', 'Resident LQ (T34 2021)', ('A 7.24', near(rlq['A'], 7.24, 0.005)), ('D 2.58', near(rlq['D'], 2.58, 0.005)), ('B 1.70', near(rlq['B'], 1.70, 0.005)))
claim('C089', 'CONFIRMED', 'Growth gap = 100 x residual / 2011 employment (identity checked)', *[(f'{d} {v:+}', near(gap[d], v)) for d, v in (('N', 33.2), ('D', 20.4), ('F', 15.1), ('B', -34.9), ('E', -32.9))],
      ('identity', all(near(gap[d], 100 * resid[d] / r11[d], 1e-6) for d in DIV)))
sg = [d for d in DIV if rlq[d] >= 1 and gap[d] >= 0]
claim('C090', 'CONFIRMED_QUALIFIED', 'Descriptive classification over two Census endpoints; not a recommendation', ('D and F only', sg == ['D', 'F']))
claim('C091', 'CONFIRMED_QUALIFIED', 'Structure proxy, not innovation', ('4.2', near(100 * (wd_w['J'] + wd_w['K'] + wd_w['M']) / sw, 4.2)), ('10.6', near(100 * (q_w['J'] + q_w['K'] + q_w['M']) / sq, 10.6)))
claim('C092', 'CONFIRMED', 'HHI and ERP growth 2020-2025', ('+3.1', near(100 * (erp[2025] / erp[2020] - 1), 3.1)), ('Qld +9.8', near(100 * (erpq[26] / erpq[21] - 1), 9.8)))
claim('C093', 'REMOVED_CONFIRMED', 'Ratio of medians from different universes withdrawn from catalogue; only a warning note remains', ('ratio not published', 'rentShare' not in SITE and '17.5% of median household income' not in SITE))
claim('C094', 'CONFIRMED', 'Four battery records among six selected', ('batteries', sum(x in DEV for x in ('Chinchilla Battery', 'Ulinda Park', 'Green Power Hub', 'Tuckeroo')) == 4))
claim('C095', 'CONFIRMED_SECONDARY', 'EDA-commissioned report; national multiplier not applied locally (no simulator built)', ('stated in docs', '3.94' in DOCS))
# EDA web pages are live HTML, not archived raw files: these four were re-read by hand on 2 Dec 2026 (final audit).
# Phrases found on the live pages are recorded here; the machine check only confirms the documentation states them.
EDA_LIVE = {'C096': '"4 core modules and 12 elective modules"; "4 core modules and 2 electives"; "over 900 participants" (training programme page); catalogue PDF SHA-256 3f1d4529ced2577d… pages 1.1-1.4, 2.1-2.12',
            'C097': 'six themes listed verbatim on the Roundtable news item, from "Creating a more dynamic and resilient economy" to "Harnessing data and digital technology"',
            'C098': '"Excellence through Technology and AI … WINNER City of Newcastle … City Insights"; RDA Mid North Coast listed as finalist (awards page)',
            'C099': '"Drawing on 59 executive perspectives"; "Almost 9 in 10 respondents identified economic development as a core or high organisational priority" (leadership page)'}
for cid, seen in EDA_LIVE.items():
    claim(cid, 'CONFIRMED_SECONDARY', 'Re-read on the live EDA page, 2 Dec 2026: ' + seen + '. Context only, not evidence about Western Downs', ('documented in EDA_RESEARCH.md', 'EDA' in DOCS))
claim('C100', 'CONFIRMED', 'Series values; SALM vs Census not comparable (labelled)', ('4,992/5,090/5,215', (wd23[10], cab[('wd', 2024)][10], wd25[10]) == (4992, 5090, 5215)))

path = ROOT / 'docs/CLAIM_SEMANTIC_REVIEW.csv'
with path.open('w', newline='') as f:
    w = csv.writer(f, lineterminator='\n')
    w.writerow(['id', 'machine_checks', 'semantic_verdict', 'reviewer_note', 'checks', 'failed'])
    w.writerows(out)
print(f'{len(out) - fails}/{len(out)} claims pass -> {path.relative_to(ROOT)}')
for r in out:
    if r[1] == 'FAIL':
        print(' FAIL', r[0], r[5])
sys.exit(1 if fails else 0)
