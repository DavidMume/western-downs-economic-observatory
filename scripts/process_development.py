"""Phase 5 datasets and the Regional Industry Opportunity Matrix.

Inputs (data/raw, registered in sources.json by download_extra.py):
- ABS Counts of Australian Businesses (8165.0) data cube 10, June 2023-2025, LGA x industry x employment size.
- DEWR Small Area Labour Markets, smoothed LGA estimates (ASGS 2025), quarterly to June 2026.
- RTA median weekly rents for new bonds, LGA and Queensland, quarterly to September 2026.
- QGSO Queensland Government population projections 2025 edition, LGA low/medium/high, 2021-2046.
Every join is checked against figures already audited (Census, ERP), so a wrong row fails loudly.
"""
from pathlib import Path
import json, math
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'data/raw'
LGAS = {'LGA37310': 'Western Downs', 'LGA36910': 'Toowoomba', 'LGA34860': 'Maranoa', 'LGA36630': 'South Burnett'}
QLD = '3'
# Transparent industry grouping used only to colour the opportunity matrix (ANZSIC 2006 divisions).
CATEGORY = {**dict.fromkeys('AB', 'primary'), **dict.fromkeys('CDEFI', 'industrial'),
            **dict.fromkeys('GHPQRS', 'population'), **dict.fromkeys('JKLMNO', 'business')}
SMALL = 100  # resident workers in 2021 below which a growth rate is flagged as volatile


def businesses(erp):
    out = {}
    for sheet, year in [('Table 3', 2023), ('Table 2', 2024), ('Table 1', 2025)]:
        d = pd.read_excel(RAW / 'cabee-8165DC10-jun2021-jun2025.xlsx', sheet_name=sheet, header=None)
        d = d[d[0].astype(str).str.strip().ne('') & d[3].notna()].copy()
        d.columns = ['state', 'lga', 'name', 'ind', 'indName', 'non', 's1_4', 's5_19', 's20_199', 's200', 'total']
        qld = d[d.state == 'Queensland']
        tot = pd.read_excel(RAW / 'cabee-8165DC10-jun2021-jun2025.xlsx', sheet_name=sheet, header=None)
        qld_total = float(tot[tot[0].astype(str).str.strip() == 'Total Queensland'][10].iloc[0])
        # Industry rows of all Queensland LGAs (incl. "no usual address") are perturbed by the ABS; only the state
        # total is not. They must still add up to the published total within 0.1%.
        assert abs(qld.total.astype(float).sum() / qld_total - 1) < 0.001, (year, qld.total.sum(), qld_total)
        def block(rows):
            rows = rows[rows.ind != 'X']
            size = {k: float(rows[k].astype(float).sum()) for k in ['non', 's1_4', 's5_19', 's20_199', 's200']}
            return dict(total=float(rows.total.astype(float).sum()), size=size,
                        industry={r.ind: float(r.total) for r in rows.itertuples()})
        for code, name in LGAS.items():
            rows = d[d.lga.astype(str) == code[3:]]
            assert (rows.name == name).all() and len(rows) == 20, (code, len(rows))
            t = tot[(tot[1].astype(str) == code[3:]) & (tot[4].astype(str).str.strip() == 'Total')]
            assert len(t) == 1, code
            # Published LGA total (used for counts); industry rows are perturbed and may differ by a few businesses.
            # Use the published marginal size counts, not sums of perturbed
            # industry-size cells with the unknown industry excluded.
            marginal = {k: float(t[c].iloc[0]) for c, k in enumerate(['non', 's1_4', 's5_19', 's20_199', 's200'], 5)}
            out.setdefault(code, {})[year] = block(rows) | {'total': float(t[10].iloc[0]), 'size': marginal, 'sumOfRows': block(rows)['total']}
        q = qld.groupby('ind')[['non', 's1_4', 's5_19', 's20_199', 's200', 'total']].sum().reset_index()
        qt = tot[tot[0].astype(str).str.strip() == 'Total Queensland']
        marginal = {k: float(qt[c].iloc[0]) for c, k in enumerate(['non', 's1_4', 's5_19', 's20_199', 's200'], 5)}
        out.setdefault(QLD, {})[year] = block(q) | {'total': qld_total, 'size': marginal, 'sumOfRows': float(qld.total.astype(float).sum())}
    for code, years in out.items():
        for y, b in years.items():
            b['perThousand'] = 1000 * b['total'] / erp[code]['series'][str(y)]
            b['nonEmployingShare'] = 100 * b['size']['non'] / b['total']
    return out


def salm():
    x = RAW / 'salm-smoothed-lga-asgs2025-jun2026.xlsx'
    def sheet(name):
        d = pd.read_excel(x, sheet_name=name, header=None)
        head = d.iloc[3].tolist()
        d = d.iloc[4:]; d = d[d[1].astype(str).str.fullmatch(r'\d{5}')]
        d.index = d[1].astype(str)
        return d.iloc[:, 2:].replace('-', float('nan')).astype(float), [pd.Timestamp(h).strftime('%Y-%m') for h in head[2:]]
    rate, quarters = sheet('Smoothed LGA unemployment rates')
    un, _ = sheet('Smoothed LGA unemployment')
    lf, _ = sheet('Smoothed LGA labour force')
    out = {'quarters': quarters}
    for code in LGAS:
        c = code[3:]
        # The published rate must equal unemployed / labour force (rounded to one decimal).
        calc = (100 * un.loc[c] / lf.loc[c]).round(1)
        assert (abs(calc.values - rate.loc[c].values) <= 0.051).all(), code
        out[code] = dict(rate=rate.loc[c].tolist(), unemployed=un.loc[c].tolist(), labourForce=lf.loc[c].tolist())
    q = [c for c in un.index if c.startswith('3')]
    U, L = un.loc[q].sum(skipna=True), lf.loc[q].sum(skipna=True)
    out[QLD] = dict(rate=(100 * U / L).round(1).tolist(), unemployed=U.tolist(), labourForce=L.tolist(),
                    note='Sum of all Queensland LGA SALM estimates (not the ABS Labour Force Survey state series).')
    return out


def rents():
    x = RAW / 'rta-bond-statistics.xlsx'
    def read(sheet, label_col):
        d = pd.read_excel(x, sheet_name=sheet, header=None)
        hdr = d.iloc[:12]
        row_m = next(i for i in range(12) if str(hdr.iloc[i, 4]).strip() in ('Mar', 'Jun', 'Sep', 'Dec'))
        mon = d.iloc[row_m, 4:].tolist(); yr = d.iloc[row_m + 1, 4:].tolist()
        quarters = [f'{int(y)}-{m}' for m, y in zip(mon, yr) if str(m) != 'nan' and str(y) != 'nan']
        body = d.iloc[row_m + 2:]
        return body, quarters
    out = {}
    body, quarters = read('7 lga-rents ', 2)
    out['quarters'] = quarters
    for code, name in LGAS.items():
        rows = body[body[2].astype(str).str.strip() == f'{name} (R)']
        for dw in ['All dwellings', 'House 3']:
            r = rows[rows[3].astype(str).str.strip() == dw]
            assert len(r) == 1, (code, dw)
            out.setdefault(code, {})[dw] = [None if pd.isna(v) or v == '' else float(v) for v in r.iloc[0, 4:4 + len(quarters)].tolist()]
    qb, qq = read('10 qld-rents', 2)
    assert qq == quarters
    for dw in ['All dwellings', 'House 3']:
        r = qb[(qb[2].astype(str).str.strip() == 'Queensland') & (qb[3].astype(str).str.strip() == dw)]
        assert len(r) == 1, dw
        out.setdefault(QLD, {})[dw] = [None if pd.isna(v) or v == '' else float(v) for v in r.iloc[0, 4:4 + len(quarters)].tolist()]
    return out


def projections(erp):
    out = {}
    for series in ['Low', 'Medium', 'High']:
        d = pd.read_excel(RAW / 'qgso-projections-lga-2021-2046.xlsx', sheet_name=f'{series} series', header=None)
        years = [2021, 2026, 2031, 2036, 2041, 2046]
        for code, name in {**LGAS, QLD: 'Queensland'}.items():
            r = d[d[0].astype(str).str.strip() == name]
            assert len(r) == 1, (series, name)
            vals = [float(v) for v in r.iloc[0, 1:7]]
            # The 2021 base is final ERP and must equal the audited ABS ERP for 2021.
            assert vals[0] == erp[code]['series']['2021'], (name, vals[0], erp[code]['series']['2021'])
            out.setdefault(code, {})[series.lower()] = dict(zip(map(str, years), vals))
    out['edition'] = 'Queensland Government population projections, 2025 edition (QGSO); 2021 LGA boundaries; 2021 = final ERP'
    return out


def matrix(regions):
    wd = next(r for r in regions if r['code'] == 'LGA37310'); q = next(r for r in regions if r['code'] == QLD)
    qi = {i['id']: i for i in q['industries']}
    rows = []
    for i in wd['industries']:
        g_r, g_q = i['growth'], qi[i['id']]['growth']
        rel = g_r - g_q
        # Relative growth equals the shift-share competitive residual divided by base employment.
        assert math.isclose(rel / 100 * i['history']['2011'], i['shiftShare']['competitive'], abs_tol=1e-6), i['id']
        rows.append(dict(id=i['id'], category=CATEGORY[i['id']], lq=i['residentLQ'], relGrowth=rel, growth=g_r, qldGrowth=g_q,
                         employment=i['history']['2021'], base=i['history']['2011'], small=i['history']['2021'] < SMALL,
                         quadrant=('specialised' if i['residentLQ'] >= 1 else 'under') + ('-growing' if rel >= 0 else '-lagging')))
    return dict(industries=rows, xBoundary=1.0, yBoundary=0.0, smallThreshold=SMALL,
                period='2011-2021', universe='Employed residents by industry (place of usual residence), ABS Census TSP T34, 2021 LGA boundaries')


def main():
    erp = json.loads((ROOT / 'data/processed/erp.json').read_text())
    regions = json.loads((ROOT / 'data/processed/indicators.json').read_text())
    out = dict(businesses=businesses(erp), salm=salm(), rents=rents(), projections=projections(erp), matrix=matrix(regions))
    (ROOT / 'data/processed/development.json').write_text(json.dumps(out, indent=1))
    wd = out['businesses']['LGA37310'][2025]
    print('CABEE WD 2025', wd['total'], round(wd['perThousand'], 1), 'SALM WD', out['salm']['quarters'][-1], out['salm']['LGA37310']['rate'][-1],
          'Qld', out['salm'][QLD]['rate'][-1], 'RTA', out['rents']['quarters'][-1], out['rents']['LGA37310']['All dwellings'][-1],
          'QGSO 2046 med', round(out['projections']['LGA37310']['medium']['2046']))


if __name__ == '__main__':
    main()
