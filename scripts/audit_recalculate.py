"""Independent recalculation audit.

Re-derives every published regional statistic directly from the original ABS
DataPack archives, deliberately without importing any pipeline module, and
compares the results with public/data/observatory.json. Writes
docs/independent_recalculation.csv and exits non-zero on any mismatch.
Requires the ignored raw archives (run scripts/download_data.py first).
"""
from pathlib import Path
import csv, math, re, sys, zipfile
import json
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'data/raw'
CODES = {'LGA37310': 'LGA', 'LGA36910': 'LGA', 'LGA34860': 'LGA', 'LGA36630': 'LGA', '3': 'STE'}
# ANZSIC 2006 divisions A-S, in DataPack column order; "not stated / inadequately described" excluded.
W09 = ['AgFF', 'Min', 'Mnf', 'EGWWS', 'Const', 'WST', 'RetT', 'AcFd', 'TPW', 'IMT', 'FinIns', 'RHRE', 'ProSTS', 'AdSup', 'PubAS', 'EdTrn', 'HC_SA', 'ArtsR', 'OthSvs']
G54 = ['Ag_For_Fshg', 'Mining', 'Manufact', 'El_Gas_Wt_Waste', 'Constru', 'WhlesaleTde', 'RetTde', 'Accom_food', 'Trans_post_wrehsg', 'Info_media_teleco', 'Fin_Insur', 'RtnHir_REst', 'Pro_scien_tec', 'Admin_supp', 'Public_admin_sfty', 'Educ_trng', 'HlthCare_SocAs', 'Art_recn', 'Oth_scs']


def read(kind, geo, table):
    z = zipfile.ZipFile(RAW / f'2021_{kind}_{geo}_for_QLD_short-header.zip')
    out = None
    for n in z.namelist():
        if n.endswith('.csv') and re.search(rf'_{table}[A-Z]?_', n):
            d = pd.read_csv(z.open(n), dtype={0: str})
            d = d.set_index(d.columns[0])
            out = d if out is None else out.join(d, rsuffix='_dup')
    if out is None:
        raise KeyError((kind, geo, table))
    return out


def expected():
    cache = {}
    def t(kind, geo, table):
        return cache.setdefault((kind, geo, table), read(kind, geo, table))
    rows = {}
    for code, geo in CODES.items():
        g01, g02, g43 = (t('GCP', geo, x).loc[code] for x in ('G01', 'G02', 'G43'))
        g54, w09, t01, t34 = t('GCP', geo, 'G54').loc[code], t('WPP', geo, 'W09').loc[code], t('TSP', geo, 'T01').loc[code], t('TSP', geo, 'T34').loc[code]
        young = g01.Age_0_4_yr_P + g01.Age_5_14_yr_P
        old = g01.Age_65_74_yr_P + g01.Age_75_84_yr_P + g01.Age_85ov_P
        # Sum the 15-64 bands. ABS perturbs each cell independently, so Tot_P_P minus the
        # 0-14 and 65+ bands differs slightly (<0.03 points on the ratio); bands keep it internally consistent.
        working = sum(g01[c] for c in ('Age_15_19_yr_P', 'Age_20_24_yr_P', 'Age_25_34_yr_P', 'Age_35_44_yr_P', 'Age_45_54_yr_P', 'Age_55_64_yr_P'))
        res = [float(g54[f'P_{c}_Tot']) for c in G54]
        work = [float(w09[f'{c}_Tot_P']) for c in W09]
        hist = {y: float(t01[f'Tot_persons_C{y % 100}_P']) for y in (2011, 2016, 2021)}
        t34_cols = [c for c in t34.index if c.endswith('_P')]
        r = dict(population=g01.Tot_P_P, medianAge=g02.Median_age_persons, income=g02.Median_tot_hhd_inc_weekly,
                 rent=g02.Median_rent_weekly, mortgage=g02.Median_mortgage_repay_monthly,
                 dependency=100 * (young + old) / working,
                 participation_abs_published=g43.Percnt_LabForc_prticipation_P,
                 unemployment_abs_published=g43.Percent_Unem_loyment_P,
                 populationGrowth=100 * (hist[2021] / hist[2011] - 1),
                 workplaceTotal=float(w09.Tot_P), res=res, work=work, hist=hist,
                 t34_2011=sum(float(t34[c]) for c in t34_cols if '_C11_' in c and not c.startswith(('Tot', 'Ind_')) ))
        for basis, v in (('resident', res), ('workplace', work)):
            s = sum(v)
            r[basis + 'HHI'] = sum((x / s) ** 2 for x in v)
            r[basis + 'Share'] = [x / s for x in v]
        rows[code] = r
    q = rows['3']
    for r in rows.values():
        for basis in ('resident', 'workplace'):
            r[basis + 'LQ'] = [a / b for a, b in zip(r[basis + 'Share'], q[basis + 'Share'])]
    return rows


def main():
    exp = expected()
    pub = {r['code']: r for r in json.loads((ROOT / 'public/data/observatory.json').read_text())['regions']}
    out, bad = [], 0
    def cmp(code, metric, published, independent, tol):
        nonlocal bad
        ok = published is not None and math.isclose(float(published), float(independent), abs_tol=tol)
        bad += not ok
        out.append([pub[code]['name'], code, metric, published, round(float(independent), 6), tol, 'MATCH' if ok else 'MISMATCH'])
    for code, e in exp.items():
        p = pub[code]
        for k in ('population', 'medianAge', 'income', 'rent', 'mortgage', 'dependency', 'populationGrowth', 'workplaceTotal', 'residentHHI', 'workplaceHHI'):
            cmp(code, k, p[k], e[k], 1e-6)
        # ABS publishes rates to 1 dp; pipeline recomputes from counts.
        cmp(code, 'participation (ABS G43)', p['participation'], e['participation_abs_published'], 0)
        cmp(code, 'unemployment (ABS G43)', p['unemployment'], e['unemployment_abs_published'], 0)
        erp = pub[code]['erp']
        cmp(code, 'ERP 2025 = 2024 + change', erp['erp2025'], erp['erp2024'] + erp['change'], 0)
        for h in p['history']:
            cmp(code, f"population {h['year']}", h['population'], e['hist'][h['year']], 0)
        for i, s in enumerate(p['industries']):
            cmp(code, f"{s['name']} resident", s['resident'], e['res'][i], 0)
            cmp(code, f"{s['name']} workplace", s['workplace'], e['work'][i], 0)
            cmp(code, f"{s['name']} residentLQ", s['residentLQ'], e['residentLQ'][i], 1e-9)
            cmp(code, f"{s['name']} workplaceLQ", s['workplaceLQ'], e['workplaceLQ'][i], 1e-9)
    # SEIFA 2021 IRSD (LGA) and Queensland ERP 2001/2025, read straight from the ABS workbooks.
    seifa = pd.read_excel(RAW / 'seifa-2021-lga.xlsx', sheet_name='Table 1', header=None, dtype={0: str}).set_index(0)
    for code in ('37310', '36910', '34860', '36630'):
        cmp('LGA' + code, 'SEIFA IRSD score', pub['LGA' + code]['seifa']['irsd'], seifa.loc[code, 2], 0)
        cmp('LGA' + code, 'SEIFA IRSD decile (Australia)', pub['LGA' + code]['seifa']['decileAus'], seifa.loc[code, 3], 0)
    states = pd.read_excel(RAW / '32180DS0003_2001-25.xlsx', sheet_name='Table 5', header=None, dtype={0: str}).set_index(0)
    for i, year in ((2, '2001'), (26, '2025')):
        cmp('3', f'ERP {year}', pub['3']['erp']['series'][year], states.loc['3', i], 0)
    # Phase 5 datasets, read with openpyxl cell by cell (no pandas parsing shared with the pipeline).
    import openpyxl
    dev = json.loads((ROOT / 'public/data/observatory.json').read_text())['development']
    names = {'LGA37310': 'Western Downs', 'LGA36910': 'Toowoomba', 'LGA34860': 'Maranoa', 'LGA36630': 'South Burnett'}
    wb = openpyxl.load_workbook(RAW / 'cabee-8165DC10-jun2021-jun2025.xlsx', read_only=True)
    for sheet, year in (('Table 1', '2025'), ('Table 2', '2024'), ('Table 3', '2023')):
        for row in wb[sheet].iter_rows(values_only=True):
            if row[0] == 'Total Queensland':
                cmp('3', f'CABEE businesses {year}', dev['businesses']['3'][year]['total'], row[10], 0)
            for code, name in names.items():
                if str(row[1]) == code[3:] and row[4] == 'Total':
                    cmp(code, f'CABEE businesses {year}', dev['businesses'][code][year]['total'], row[10], 0)
    wb = openpyxl.load_workbook(RAW / 'salm-smoothed-lga-asgs2025-jun2026.xlsx', read_only=True)
    for row in wb['Smoothed LGA unemployment rates'].iter_rows(values_only=True):
        for code, name in names.items():
            if row[0] == name:
                cmp(code, 'SALM smoothed unemployment rate, latest quarter', dev['salm'][code]['rate'][-1], float(row[-1]), 0)
    wb = openpyxl.load_workbook(RAW / 'rta-bond-statistics.xlsx', read_only=True)
    for sheet, label, code in [('7 lga-rents ', n + ' (R)', c) for c, n in names.items()] + [('10 qld-rents', 'Queensland', '3')]:
        for row in wb[sheet].iter_rows(values_only=True):
            if row[2] == label and row[3] == 'All dwellings':
                cmp(code, 'RTA median rent, all dwellings, latest quarter', dev['rents'][code]['All dwellings'][-1], float(row[3 + len(dev['rents']['quarters'])]), 0)
    wb = openpyxl.load_workbook(RAW / 'qgso-projections-lga-2021-2046.xlsx', read_only=True)
    for series in ('Low', 'Medium', 'High'):
        for row in wb[f'{series} series'].iter_rows(values_only=True):
            for code, name in {**names, '3': 'Queensland'}.items():
                if row[0] == name:
                    cmp(code, f'QGSO 2025 edn {series.lower()} 2046', dev['projections'][code][series.lower()]['2046'], row[6], 1e-6)
    path = ROOT / 'docs/independent_recalculation.csv'
    with path.open('w', newline='') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(['region', 'code', 'metric', 'published', 'independent', 'tolerance', 'result'])
        w.writerows(out)
    print(f'{len(out) - bad}/{len(out)} match; {bad} mismatches -> {path.relative_to(ROOT)}')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
